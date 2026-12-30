expect "main on the server has the old drinks and your salt coffee" test "$(git -C server.git show main:menu.txt | tr -d '\r')" = "Milk coffee 29000
Black coffee 25000
Salt coffee 35000"
expect "main on the server still has the hours of Duc" test "$(git -C server.git show main:hours.txt | tr -d '\r')" = "Mon to Fri 06:30-22:00"
expect "your main and main on the server are the same" test "$(git -C binh rev-parse main)" = "$(git -C server.git rev-parse main)"
expect "the server has the branch summer-menu, with all drinks and peach tea at the end" test "$(git -C server.git show summer-menu:menu.txt | tr -d '\r')" = "Milk coffee 29000
Black coffee 25000
Salt coffee 35000
Peach tea 39000"
expect "your branch summer-menu tracks origin/summer-menu" test "$(git -C binh rev-parse --abbrev-ref 'summer-menu@{upstream}')" = origin/summer-menu
expect "every change in binh is committed" test -z "$(git -C binh status --porcelain)"
