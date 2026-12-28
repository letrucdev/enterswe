import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/** Checks Flyway migrations. Needs only a JDK (21 or later) and git: java CheckMigrations.java --help */
public class CheckMigrations {

    private static final String HELP = """
            Usage: java CheckMigrations.java [--dir <folder>] [--base <git ref>]

            Checks the names, versions and history of the Flyway migrations, then prints the next free version.

              --dir   folder of the migrations (default: src/main/resources/db/migration)
              --base  branch or commit whose migrations were already applied (default: main)

            Exit code: 0 no problem, 1 problems found, 2 the check could not run.
            """;
    private static final Pattern NAME = Pattern.compile("V(\\d+)__[a-z0-9]+(_[a-z0-9]+)*\\.sql");
    private static final Pattern COMMENT = Pattern.compile("--[^\\n]*|/\\*.*?\\*/", Pattern.DOTALL);
    private static final Pattern CONCURRENTLY = Pattern.compile("\\bINDEX\\s+CONCURRENTLY\\b", Pattern.CASE_INSENSITIVE);

    public static void main(String[] args) throws Exception {
        Path dir = Path.of("src/main/resources/db/migration");
        String base = "main";
        for (int i = 0; i < args.length; i++) {
            if (args[i].equals("--help")) {
                System.out.print(HELP);
                return;
            }
            if (i + 1 == args.length) {
                stop("Unknown option or missing value: " + args[i] + ". Run with --help.");
            }
            switch (args[i]) {
                case "--dir" -> dir = Path.of(args[++i]);
                case "--base" -> base = args[++i];
                default -> stop("Unknown option: " + args[i] + ". Run with --help.");
            }
        }
        if (!Files.isDirectory(dir)) {
            stop("No folder " + dir + ". Run from the project root or pass --dir.");
        }

        List<String> problems = new ArrayList<>(changedSince(base, dir));
        Map<Integer, String> versions = new TreeMap<>();
        for (Path file : sqlFiles(dir)) {
            check(file, versions, problems);
        }

        problems.forEach(problem -> System.out.println("PROBLEM " + problem));
        int next = versions.keySet().stream().mapToInt(Integer::intValue).max().orElse(0) + 1;
        System.out.println("Next free version: V" + next);
        System.exit(problems.isEmpty() ? 0 : 1);
    }

    private static List<Path> sqlFiles(Path dir) throws IOException {
        try (Stream<Path> files = Files.list(dir)) {
            return files.filter(file -> file.toString().endsWith(".sql")).sorted().toList();
        }
    }

    private static void check(Path file, Map<Integer, String> versions, List<String> problems) throws IOException {
        String name = file.getFileName().toString();
        Matcher matcher = NAME.matcher(name);
        if (!matcher.matches()) {
            problems.add(name + ": the name must look like V2__add_loan_note.sql");
            return;
        }
        String other = versions.putIfAbsent(Integer.valueOf(matcher.group(1)), name);
        if (other != null) {
            problems.add(name + ": same version as " + other);
        }
        String sql = COMMENT.matcher(Files.readString(file)).replaceAll("");
        List<String> statements = Stream.of(sql.split(";")).filter(part -> !part.isBlank()).toList();
        long concurrent = statements.stream().filter(part -> CONCURRENTLY.matcher(part).find()).count();
        if (concurrent > 0 && concurrent < statements.size()) {
            problems.add(name + ": CONCURRENTLY cannot run in a transaction, so move the other statements to another file");
        }
    }

    /** Flyway stores a checksum of every applied file, so changing one breaks every database that ran it. */
    private static List<String> changedSince(String base, Path dir) throws IOException, InterruptedException {
        Process git = new ProcessBuilder(
                        "git", "diff", "--name-status", "--no-renames", "--diff-filter=MD", base, "--", dir.toString())
                .redirectErrorStream(true)
                .start();
        List<String> lines = new String(git.getInputStream().readAllBytes()).lines()
                .filter(line -> !line.startsWith("warning:"))
                .toList();
        if (git.waitFor() != 0) {
            stop("git diff failed for base '" + base + "'. Pass the right branch with --base. " + String.join(" ", lines));
        }
        return lines.stream()
                .map(line -> line.substring(line.lastIndexOf('/') + 1)
                        + ": already in " + base + ", so it must not change. Add a new migration.")
                .toList();
    }

    private static void stop(String message) {
        System.err.println(message);
        System.exit(2);
    }
}
