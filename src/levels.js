// Tile legend:
// '#' = Wall
// '.' = Lit walkable path
// 'S' = Safe shadow zone
// 'P' = Player spawn (safe)
// 'E' = Extraction exit

export const LEVELS = [
  {
    id: 1,
    name: "Courtyard",
    parTime: 45,
    cloakCharges: 2,
    switches: [
      {
        col: 4,
        row: 10,
        targets: [{ type: "shadow", col: 11, row: 7 }],
      },
    ],
    guards: [
      {
        speed: 70,
        visionRange: 145,
        waypoints: [
          { col: 8, row: 7 },
          { col: 15, row: 7 },
          { col: 15, row: 11 },
          { col: 8, row: 11 },
        ],
      },
    ],
    grid: [
      "########################",
      "#P..SSS....##....SSS..E#",
      "#...SSS....##....SSS...#",
      "#..........##..........#",
      "#..####..........####..#",
      "#..#SS#....SS....#SS#..#",
      "#..#SS#....SS....#SS#..#",
      "#......................#",
      "#......####..####......#",
      "#..SS..#........#..SS..#",
      "#..SS..#........#..SS..#",
      "#......................#",
      "########################",
    ],
  },
  {
    id: 2,
    name: "Watchpost",
    parTime: 55,
    cloakCharges: 2,
    switches: [
      {
        col: 11,
        row: 5,
        targets: [
          { type: "gate", col: 19, row: 10 },
          { type: "shadow", col: 16, row: 10 },
        ],
      },
    ],
    guards: [
      {
        speed: 75,
        visionRange: 150,
        waypoints: [
          { col: 4, row: 5 },
          { col: 19, row: 5 },
        ],
      },
      {
        speed: 80,
        visionRange: 150,
        waypoints: [
          { col: 11, row: 1 },
          { col: 11, row: 6 },
        ],
      },
    ],
    grid: [
      "########################",
      "#P..SS..#......#..SS...#",
      "#...SS..#..SS..#..SS...#",
      "#.......#..SS..#.......#",
      "####.####......####.####",
      "#......SS......SS......#",
      "#..##..............##..#",
      "#..##..####..####..##..#",
      "#......#SS....SS#......#",
      "#..SS..#SS....SS#..SS..#",
      "#..SS..............SS.E#",
      "#......................#",
      "########################",
    ],
  },
  {
    id: 3,
    name: "Lamp Grid",
    parTime: 65,
    cloakCharges: 2,
    switches: [
      {
        col: 4,
        row: 4,
        targets: [{ type: "shadow", col: 11, row: 4 }],
      },
      {
        col: 19,
        row: 8,
        targets: [{ type: "gate", col: 20, row: 1 }],
      },
    ],
    guards: [
      {
        speed: 80,
        visionRange: 155,
        waypoints: [
          { col: 6, row: 1 },
          { col: 17, row: 1 },
        ],
      },
      {
        speed: 85,
        visionRange: 155,
        waypoints: [
          { col: 2, row: 4 },
          { col: 21, row: 4 },
          { col: 21, row: 8 },
          { col: 2, row: 8 },
        ],
      },
      {
        speed: 80,
        visionRange: 150,
        waypoints: [
          { col: 17, row: 11 },
          { col: 6, row: 11 },
        ],
      },
    ],
    grid: [
      "########################",
      "#P...#....SS....#.....E#",
      "#....#....SS....#......#",
      "#..###..######..###..###",
      "#..SS.............SS...#",
      "#..SS..##....##...SS...#",
      "#......##.SS.##........#",
      "#......##.SS.##...C....#",
      "#..SS.............SS...#",
      "#..###..######..###..###",
      "#....#....SS....#......#",
      "#....#..........#......#",
      "########################",
    ],
  },
  {
    id: 4,
    name: "Security Wing",
    parTime: 75,
    cloakCharges: 3,
    switches: [
      {
        col: 4,
        row: 7,
        targets: [
          { type: "shadow", col: 11, row: 5 },
          { type: "gate", col: 16, row: 4 },
        ],
      },
      {
        col: 19,
        row: 10,
        targets: [{ type: "gate", col: 20, row: 1 }],
      },
    ],
    guards: [
      {
        speed: 85,
        visionRange: 160,
        waypoints: [
          { col: 9, row: 1 },
          { col: 14, row: 1 },
        ],
      },
      {
        speed: 90,
        visionRange: 160,
        waypoints: [
          { col: 2, row: 5 },
          { col: 9, row: 5 },
          { col: 9, row: 9 },
          { col: 2, row: 9 },
        ],
      },
      {
        speed: 90,
        visionRange: 160,
        waypoints: [
          { col: 21, row: 5 },
          { col: 14, row: 5 },
          { col: 14, row: 9 },
          { col: 21, row: 9 },
        ],
      },
      {
        speed: 85,
        visionRange: 155,
        waypoints: [
          { col: 7, row: 11 },
          { col: 16, row: 11 },
        ],
      },
    ],
    grid: [
      "########################",
      "#P.SS..#........#..SS.E#",
      "#..SS..#..####..#..SS..#",
      "#......#..#SS#..#......#",
      "#####.##..#SS#..##.#####",
      "#.........#..#.........#",
      "#..####..........####..#",
      "#..#SS#....SS....#SS#..#",
      "#..#SS#....SS....#SS#..#",
      "#......##......##......#",
      "#..SS..##..SS..##..SS..#",
      "#..........SS..........#",
      "########################",
    ],
  },
  {
    id: 5,
    name: "Vault Route",
    parTime: 90,
    cloakCharges: 3,
    switches: [
      {
        col: 6,
        row: 4,
        targets: [{ type: "shadow", col: 11, row: 6 }],
      },
      {
        col: 11,
        row: 9,
        targets: [{ type: "gate", col: 19, row: 6 }],
      },
      {
        col: 17,
        row: 4,
        targets: [{ type: "gate", col: 20, row: 1 }],
      },
    ],
    guards: [
      {
        speed: 95,
        visionRange: 165,
        waypoints: [
          { col: 6, row: 1 },
          { col: 17, row: 1 },
        ],
      },
      {
        speed: 95,
        visionRange: 165,
        waypoints: [
          { col: 5, row: 4 },
          { col: 18, row: 4 },
        ],
      },
      {
        speed: 100,
        visionRange: 170,
        waypoints: [
          { col: 2, row: 6 },
          { col: 21, row: 6 },
        ],
      },
      {
        speed: 95,
        visionRange: 165,
        waypoints: [
          { col: 9, row: 11 },
          { col: 14, row: 11 },
          { col: 14, row: 7 },
          { col: 9, row: 7 },
        ],
      },
      {
        speed: 90,
        visionRange: 160,
        waypoints: [
          { col: 21, row: 8 },
          { col: 21, row: 11 },
        ],
      },
    ],
    grid: [
      "########################",
      "#P..#....SS..SS....#..E#",
      "#...#....SS..SS....#...#",
      "#.#.###..######..###.#.#",
      "#.#..SS..........SS..#.#",
      "#.#..SS..##..##..SS..#.#",
      "#........##..##........#",
      "###.###..........###.###",
      "#...#SS..######..SS#...#",
      "#...#SS..#....#..SS#...#",
      "#........#....#........#",
      "#....SS....C.....SS....#",
      "########################",
    ],
  },
];
