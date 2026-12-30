expect "main has its four commits again" test "$(git log --format=%s main)" = "Add egg coffee
Add salt coffee
Add the opening hours
Add the menu"
expect "the menu on main has all four drinks" test "$(git show main:menu.txt | tr -d '\r')" = "Milk coffee 29000
Black coffee 25000
Salt coffee 35000
Egg coffee 40000"
expect "the branch lunch-menu exists" git show-ref --verify refs/heads/lunch-menu
expect "lunch-menu ends with its two commits" test "$(git log -2 --format=%s lunch-menu)" = "Add noodle soup
Add the lunch menu"
expect "lunch.txt on lunch-menu has both dishes" test "$(git show lunch-menu:lunch.txt | tr -d '\r')" = "Chicken rice 45000
Noodle soup 50000"
expect "every change is committed" test -z "$(git status --porcelain)"
