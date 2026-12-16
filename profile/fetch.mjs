// Reads public GitHub data for the profile cards. Needs GITHUB_TOKEN; without one it exits cleanly.
import fs from 'node:fs';
import cfg from './config.json' with { type: 'json' };

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('GITHUB_TOKEN is not set: skipping fetch, cards will use sample data.');
  process.exit(0);
}

const query = `query($login:String!){
  user(login:$login){
    followers{totalCount}
    repositories(ownerAffiliations:OWNER,isFork:false,first:100,privacy:PUBLIC){
      totalCount
      nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
    }
    contributionsCollection{
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}
    }
  }
}`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
  body: JSON.stringify({ query, variables: { login: cfg.username } }),
});
const json = await res.json();
if (!res.ok || json.errors || !json.data?.user) {
  console.error('GitHub API error:', JSON.stringify(json.errors ?? json).slice(0, 500));
  process.exit(1);
}
const u = json.data.user;
const cc = u.contributionsCollection;
const langs = {};
let stars = 0;
for (const r of u.repositories.nodes) {
  stars += r.stargazerCount;
  for (const e of r.languages.edges) langs[e.node.name] = (langs[e.node.name] || 0) + e.size;
}
const out = {
  fetchedAt: new Date().toISOString(),
  commits: cc.totalCommitContributions,
  prs: cc.totalPullRequestContributions,
  issues: cc.totalIssueContributions,
  stars,
  repos: u.repositories.totalCount,
  followers: u.followers.totalCount,
  total: cc.contributionCalendar.totalContributions,
  days: cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays),
  langs,
};
fs.mkdirSync('profile/data', { recursive: true });
fs.writeFileSync('profile/data/github.json', JSON.stringify(out));
console.log(`Saved data: ${out.commits} commits, ${out.days.length} days.`);
