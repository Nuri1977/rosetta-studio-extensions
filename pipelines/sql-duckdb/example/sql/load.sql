-- Loads the sample orders into the warehouse file.
CREATE OR REPLACE TABLE orders AS
SELECT * FROM read_csv('data/orders.csv', header = true);

CREATE OR REPLACE TABLE revenue_by_customer AS
SELECT customer, count(*) AS orders, sum(amount) AS revenue
FROM orders
WHERE status = 'paid'
GROUP BY customer
ORDER BY revenue DESC;
