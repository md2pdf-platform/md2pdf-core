# Mermaid corpus

## architecture

```mermaid
architecture-beta
    group api(cloud)[API]
    service db(database)[DB] in api
```

## block

```mermaid
block-beta
    columns 2
    a b
```

## c4

```mermaid
C4Context
    title System
    Person(user, "User")
    System(sys, "System")
    Rel(user, sys, "Uses")
```

## class

```mermaid
classDiagram
    class Animal {
        +String name
        +makeSound()
    }
    class Dog {
        +fetch()
    }
    Animal <|-- Dog
```

## er

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
```

## flowchart

```mermaid
flowchart TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Do it]
    B -->|No| D[Skip]
    C --> E[End]
    D --> E
```

## gantt

```mermaid
gantt
    title Plan
    section Phase A
    Task1 :a1, 2024-01-01, 30d
    Task2 :after a1, 20d
```

## gitgraph

```mermaid
gitGraph
    commit
    branch develop
    commit
    checkout main
    merge develop
```

## journey

```mermaid
journey
    title Day
    section Morning
      Coffee: 5: Me
```

## kanban

```mermaid
kanban
  col[Todo]
    task1[Task 1]
```

## mindmap

```mermaid
mindmap
  root((Root))
    Branch A
      Leaf 1
    Branch B
```

## packet

```mermaid
packet-beta
0-15: "Source Port"
16-31: "Dest Port"
```

## pie

```mermaid
pie title Pets
    "Dogs" : 386
    "Cats" : 85
```

## quadrant

```mermaid
quadrantChart
    title Reach
    x-axis Low --> High
    y-axis Low --> High
    A: [0.3, 0.6]
```

## radar

```mermaid
radar-beta
    axis A, B, C
    curve x: 1, 2, 3
```

## sankey

```mermaid
sankey-beta
A,B,10
B,C,5
```

## sequence

```mermaid
sequenceDiagram
    participant A as Alice
    participant B as Bob
    A->>B: Hello Bob
    B-->>A: Hi Alice
    Note over A,B: A note
```

## state

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Running : start
    Running --> Idle : stop
    Running --> [*]
```

## timeline

```mermaid
timeline
    title History
    2020 : Event A
    2021 : Event B : Event C
```

## treemap

```mermaid
treemap-beta
"root":::
  "a": 10
  "b": 20
```

## xychart

```mermaid
xychart-beta
    title "Sales"
    x-axis [jan, feb, mar]
    bar [10, 20, 30]
    line [15, 25, 20]
```
