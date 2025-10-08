create table if not exists users(
    ID uuid primary key,
    name text not null,
    email text not null,
    password text not null,
    role text not null
);