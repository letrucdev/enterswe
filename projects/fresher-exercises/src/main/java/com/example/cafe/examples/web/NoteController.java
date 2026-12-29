package com.example.cafe.examples.web;

import java.net.URI;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

    private final Map<Long, Note> notes = new ConcurrentHashMap<>();
    private final AtomicLong nextId = new AtomicLong(1);

    // #region create
    @PostMapping
    ResponseEntity<Note> add(@RequestBody NoteRequest request) {
        Note note = new Note(nextId.getAndIncrement(), request.text());
        notes.put(note.id(), note);
        return ResponseEntity.created(URI.create("/api/notes/" + note.id())).body(note);
    }
    // #endregion create

    // #region read
    @GetMapping("/{id}")
    ResponseEntity<Note> get(@PathVariable long id) {
        return ResponseEntity.of(Optional.ofNullable(notes.get(id)));
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> remove(@PathVariable long id) {
        return notes.remove(id) != null
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }
    // #endregion read
}
