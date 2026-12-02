with open("./day-04.txt") as file:
    raw = file.read()

plan = raw.splitlines()

def nachbarn(plan, zeile, spalte):
    anzahl = 0
    for dz in [-1, 0, 1]:
        for ds in [-1, 0, 1]:
            z = zeile + dz
            s = spalte + ds
            if (dz != 0 or ds != 0) and 0 <= z < len(plan) and 0 <= s < len(plan[z]):
                if plan[z][s] == '@':
                    anzahl = anzahl + 1
    return anzahl

zugaenglich = 0
for zeile in range(len(plan)):
    for spalte in range(len(plan[zeile])):
        if plan[zeile][spalte] == '@' and nachbarn(plan, zeile, spalte) < 4:
            zugaenglich = zugaenglich + 1

print(zugaenglich)
