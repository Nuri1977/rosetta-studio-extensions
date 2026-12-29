'use strict';
// Code the Europe PMC config cannot say on its own: epmcPosition gives an
// author's place (1, 2, ...) in the article's author list, which with the
// article makes the key of an author row.

const epmcPosition = (authors, author) => (Array.isArray(authors) ? authors.indexOf(author) + 1 || null : null);

module.exports = { epmcPosition };
