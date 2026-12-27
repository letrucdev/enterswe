-- #region q1
SELECT d.name, sum(l.quantity) AS sold, sum(l.quantity * l.unit_price) AS revenue
FROM sale_line l
JOIN drink d ON d.id = l.drink_id
GROUP BY d.id, d.name
ORDER BY revenue DESC, d.name;
-- #endregion q1

-- #region q2
SELECT d.name
FROM drink d
LEFT JOIN sale_line l ON l.drink_id = d.id
WHERE l.sale_id IS NULL;
-- #endregion q2

-- #region q3
SELECT c.full_name, coalesce(sum(l.quantity * l.unit_price), 0) AS total
FROM customer c
LEFT JOIN sale s ON s.customer_id = c.id
LEFT JOIN sale_line l ON l.sale_id = s.id
GROUP BY c.id, c.full_name
ORDER BY total DESC, c.full_name;
-- #endregion q3
