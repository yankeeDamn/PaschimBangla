CREATE TABLE civic_representatives (
 id serial PRIMARY KEY, locality_id integer NOT NULL, role text NOT NULL, seat text NOT NULL, name text NOT NULL, contact text NOT NULL DEFAULT '', source text NOT NULL, checked date NOT NULL, status text NOT NULL DEFAULT 'DRAFT', revision integer NOT NULL DEFAULT 1,
 CONSTRAINT civic_rep_seat UNIQUE(locality_id,role,seat),
 CONSTRAINT civic_rep_status CHECK(status IN ('DRAFT','VERIFIED','PUBLISHED'))
);