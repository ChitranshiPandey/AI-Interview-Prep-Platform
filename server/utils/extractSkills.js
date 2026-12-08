const SKILL_KEYWORDS = [
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'react', 'next.js',
  'node.js', 'express', 'mongodb', 'mysql', 'postgresql', 'sql', 'html', 'css',
  'tailwind', 'redux', 'graphql', 'rest api', 'docker', 'kubernetes', 'aws',
  'azure', 'gcp', 'git', 'github', 'ci/cd', 'machine learning', 'deep learning',
  'data structures', 'algorithms', 'dsa', 'oop', 'system design', 'flutter',
  'react native', 'django', 'flask', 'fastapi', 'spring boot', 'firebase',
  'supabase', 'figma', 'agile', 'scrum', 'testing', 'jest', 'cypress',
];

export const extractSkills = (resumeText) => {
  const lowerText = resumeText.toLowerCase();
  const found = SKILL_KEYWORDS.filter((skill) => lowerText.includes(skill));
  return [...new Set(found)];
};