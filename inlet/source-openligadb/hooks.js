'use strict';
// Code the OpenLigaDB config cannot say on its own.
//
// - withFinalScore(body): each match lists its results (half time, end of
//   play) in matchResults; this adds the end-of-play result (resultTypeID 2)
//   as finalPointsTeam1 and finalPointsTeam2, empty until there is one.

const withFinalScore = (body) => (Array.isArray(body) ? body.map((m) => {
  const end = Array.isArray(m.matchResults) ? m.matchResults.find((r) => r && r.resultTypeID === 2) : null;
  return { ...m, finalPointsTeam1: end ? end.pointsTeam1 : null, finalPointsTeam2: end ? end.pointsTeam2 : null };
}) : []);

module.exports = { withFinalScore };
