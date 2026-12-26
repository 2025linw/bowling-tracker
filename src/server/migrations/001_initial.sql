CREATE TABLE sessions (
    id BLOB PRIMARY KEY NOT NULL,

    label TEXT,

    played_at TEXT NOT NULL
);

CREATE TABLE games (
    id BLOB PRIMARY KEY NOT NULL,
    session_id BLOB NOT NULL REFERENCES sessions(id),
    game_no INTEGER NOT NULL CHECK (game_no >= 1),

    UNIQUE (session_id, game_no)
);

CREATE TABLE frames (
    game_id BLOB NOT NULL REFERENCES games(id),
    frame_no INTEGER NOT NULL CHECK (frame_no BETWEEN 1 AND 10),

    roll1 INTEGER NOT NULL CHECK (roll1 BETWEEN 0 AND 10),
    roll2 INTEGER CHECK (roll2 BETWEEN 0 and 10),
    roll3 INTEGER CHECK (roll3 BETWEEN 0 and 10),

    PRIMARY KEY (game_id, frame_no),
    CHECK (
        frame_no = 10
        OR (roll3 IS NULL AND roll1 + COALESCE(roll2, 0) <= 10)
    )
) WITHOUT ROWID;
