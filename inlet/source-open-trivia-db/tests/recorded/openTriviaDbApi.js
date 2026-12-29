'use strict';
// Recorded Open Trivia DB API for the tests, written by hand in the shape of
// the documented API (opentdb.com/api_config.php: api_category.php,
// api_count.php and api.php); NOT captured from the real service. The
// questions in it are made up.

const ORIGIN = 'https://opentdb.com';
const q = (category, question, difficulty, correct, wrong) => ({ type: wrong.length > 1 ? 'multiple' : 'boolean', difficulty, category, question, correct_answer: correct, incorrect_answers: wrong });

const createOpenTriviaDbApi = () => {
  let round = 0;
  const sets = [
    [q('General Knowledge', 'What is the capital of &quot;New Zealand&quot;?', 'easy', 'Wellington', ['Auckland', 'Christchurch', 'Hamilton']), q('General Knowledge', 'The Sun is a star.', 'easy', 'True', ['False'])],
    [q('General Knowledge', 'The Sun is a star.', 'easy', 'True', ['False']), q('General Knowledge', 'How many legs does a spider have?', 'easy', '8', ['6', '10', '12'])],
  ];
  const handler = (req) => {
    if (req.path === '/api_category.php') return { json: { trivia_categories: [{ id: 9, name: 'General Knowledge' }, { id: 17, name: 'Science &amp; Nature' }] } };
    if (req.path === '/api_count.php') {
      const id = Number(req.query.get('category'));
      if (![9, 17].includes(id)) return { json: { response_code: 2 } };
      return { json: { category_id: id, category_question_count: { total_question_count: id === 9 ? 310 : 250, total_easy_question_count: 120, total_medium_question_count: 120, total_hard_question_count: id === 9 ? 70 : 10 } } };
    }
    if (req.path === '/api.php') {
      if (!(Number(req.query.get('amount')) >= 1 && Number(req.query.get('amount')) <= 50)) return { json: { response_code: 2, results: [] } };
      if (req.query.get('category') !== '9' || req.query.get('difficulty') !== 'easy') return { json: { response_code: 1, results: [] } };
      return { json: { response_code: 0, results: sets[round] } };
    }
    return { status: 404, text: 'Not found' };
  };
  return { handler, advance: () => { round = 1; } };
};

module.exports = { createOpenTriviaDbApi, ORIGIN };
