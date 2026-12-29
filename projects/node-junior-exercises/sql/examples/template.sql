-- #region template
CREATE DATABASE menu_template;
\c menu_template
CREATE TABLE drink (name text);
INSERT INTO drink VALUES ('Iced black coffee');

\c postgres
CREATE DATABASE menu_copy TEMPLATE menu_template;
\c menu_copy
SELECT * FROM drink;
-- #endregion template
