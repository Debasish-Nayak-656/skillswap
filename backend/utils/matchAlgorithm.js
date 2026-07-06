/**
 * Smart Matching Algorithm
 * Compares one user's skillsWanted against every other user's skillsOffered
 * (and vice versa) to compute a match percentage and a list of common skills.
 *
 * matchPercentage formula:
 *   overlap = number of skills the candidate offers that the user wants
 *             + number of skills the candidate wants that the user offers
 *   total   = user.skillsWanted.length + user.skillsOffered.length (denominator, min 1)
 *   percentage = round((overlap / total) * 100)
 */
const normalize = (str) => (str || '').trim().toLowerCase();

const computeMatch = (currentUser, candidateUser) => {
  const userWanted = (currentUser.skillsWanted || []).map((s) => normalize(s.name));
  const userOffered = (currentUser.skillsOffered || []).map((s) => normalize(s.name));
  const candidateOffered = (candidateUser.skillsOffered || []).map((s) => normalize(s.name));
  const candidateWanted = (candidateUser.skillsWanted || []).map((s) => normalize(s.name));

  const theyTeachWhatIWant = candidateOffered.filter((s) => userWanted.includes(s));
  const iTeachWhatTheyWant = userOffered.filter((s) => candidateWanted.includes(s));

  const commonSkills = Array.from(new Set([...theyTeachWhatIWant, ...iTeachWhatTheyWant]));
  const overlap = theyTeachWhatIWant.length + iTeachWhatTheyWant.length;
  const total = Math.max(userWanted.length + userOffered.length, 1);

  const matchPercentage = Math.min(100, Math.round((overlap / total) * 100));

  return {
    matchPercentage,
    commonSkills,
    canTeachMe: theyTeachWhatIWant,
    iCanTeach: iTeachWhatTheyWant
  };
};

// Finds and ranks matches for a given user among a pool of candidate users
const findMatches = (currentUser, candidates) => {
  return candidates
    .filter((c) => String(c._id) !== String(currentUser._id))
    .map((candidate) => {
      const { matchPercentage, commonSkills, canTeachMe, iCanTeach } = computeMatch(currentUser, candidate);
      return {
        user: candidate,
        matchPercentage,
        commonSkills,
        canTeachMe,
        iCanTeach
      };
    })
    .filter((m) => m.matchPercentage > 0)
    .sort((a, b) => b.matchPercentage - a.matchPercentage);
};

module.exports = { computeMatch, findMatches };
