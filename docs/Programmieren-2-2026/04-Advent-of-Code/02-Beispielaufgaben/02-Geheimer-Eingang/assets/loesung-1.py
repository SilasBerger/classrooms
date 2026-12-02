with open("./day-01.txt") as file:
    raw = file.read()

zeilen = raw.splitlines()

position = 50
passwort = 0
for zeile in zeilen:
    richtung = zeile[0]
    klicks = int(zeile[1:])
    if richtung == 'R':
        position = (position + klicks) % 100
    else:
        position = (position - klicks) % 100
    if position == 0:
        passwort = passwort + 1

print('Passwort:', passwort)
