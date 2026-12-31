function popCount(col: string) {
  return Array.from({ length: 10 }, (_, i) => `((${col} >> ${i}) & 1)`).join(
    ' + ',
  );
}

function pinsCheck(roll: string) {
  return `CONSTRAINT ${roll}_pins_match_count CHECK (
    ${roll}_pins IS NULL OR (
      ${roll} IS NOT NULL
      AND ${roll}_pins BETWEEN 0 AND 1023
      AND ${popCount(`${roll}_pins`)} = ${roll}
    )
  )`;
}

export default /* sql */ `
  CREATE TABLE sessions (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT,
    notes TEXT,
    played_at TEXT NOT NULL,
    archived_at TEXT,

    establishment TEXT,
    city TEXT,
    state TEXT
  );

  CREATE TABLE games (
    id TEXT PRIMARY KEY NOT NULL,
    session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    game_no INTEGER NOT NULL
      CONSTRAINT game_no_positive CHECK (game_no >= 1),

    UNIQUE (session_id, game_no)
  );

  CREATE TABLE frames (
    game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    frame_no INTEGER NOT NULL
      CONSTRAINT frame_no_range CHECK (frame_no BETWEEN 1 AND 10),

    roll1 INTEGER NOT NULL
      CONSTRAINT roll1_range CHECK (roll1 BETWEEN 0 AND 10),
    roll2 INTEGER
      CONSTRAINT roll2_range CHECK (roll2 BETWEEN 0 AND 10),
    roll3 INTEGER
      CONSTRAINT roll3_range CHECK (roll3 BETWEEN 0 AND 10),

    roll1_pins INTEGER ${pinsCheck('roll1')},
    roll2_pins INTEGER ${pinsCheck('roll2')},
    roll3_pins INTEGER ${pinsCheck('roll3')},

    PRIMARY KEY (game_id, frame_no),

    -- A rack only has 10 pins
    CONSTRAINT first_rack_max_10
      CHECK (roll1 = 10 OR roll1 + roll2 <= 10),
    CONSTRAINT second_rack_max_10
      CHECK (roll1 < 10 OR roll2 = 10 OR roll2 + roll3 <= 10),

    -- No second roll after a strike, except in the 10th
    CONSTRAINT no_roll_after_strike
      CHECK (frame_no = 10 OR roll1 < 10 OR roll2 IS NULL),

    -- A third roll needs a strike or spare in the 10th
    CONSTRAINT third_roll_needs_mark
      CHECK (roll3 IS NULL OR (
        frame_no = 10 AND roll2 IS NOT NULL AND roll1 + roll2 >= 10
      )),

    -- A pin can't fall twice in the same rack
    CONSTRAINT first_rack_pins_overlap
      CHECK (roll1 = 10 OR (roll1_pins & roll2_pins) = 0),
    CONSTRAINT second_rack_pins_overlap
      CHECK (roll1 < 10 OR roll2 = 10 OR (roll2_pins & roll3_pins) = 0)
  ) WITHOUT ROWID;
`;
