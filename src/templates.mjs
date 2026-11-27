export const JOB_TEMPLATES = {
  email1: {
    subject: '[Desired Role] at [Company Name]',
    body: `Hi [First Name],

I led [Initiative or Responsibility] at [Previous Company], where I [Measurable Achievement]. At [Previous Company], I [Second Measurable Achievement]. At [Previous Company], I contributed to [Third Measurable Achievement].

After [Number of Years] in [Professional Field] across [Relevant Industries], I'm looking to [Career Direction or Professional Goal].

I've been getting hands-on with [Relevant Skill], [Relevant Skill], [Relevant Skill] and [Relevant Skill]. You can check out some of the things I've built here: [Portfolio Link].

I'm looking for a [Desired Role] at [Company Name]. I'd like to help your team [Desired Business Outcome].

I'd be happy to [Call to Action].

Thanks,
[Full Name]
LinkedIn: [LinkedIn Profile]
Website: [Personal Website]`
  },
  email2: {
    subject: 'Re: [Original Email Subject]',
    body: `Hi [First Name],

One of the things I didn't mention in my previous email is that I'm also open to [Preferred Employment or Engagement Types] at [Company Name].

After [Number of Years] of working in [Professional Field] across [Relevant Industries], I believe I'm a global talent, and it's time for me to explore more international opportunities.

I'd love to have a conversation about how I can bring my experience in [Relevant Expertise] to your team.

Thanks,
[Full Name]`
  },
  email3: {
    subject: 'Re: [Original Email Subject]',
    body: `Hi [First Name],

Over the last [Number of Years], I've [Relevant Accomplishment], [Second Relevant Accomplishment], [Third Relevant Accomplishment] and [Fourth Relevant Accomplishment] across [Relevant Companies or Industries].

Rather than simply telling you what I can do, I'm open to taking a short practical test or working on a small project to demonstrate how I can contribute to your team.

Would you be open to giving me that opportunity?

Thanks,
[Full Name]`
  }
};

export const CLIENT_TEMPLATES = {
  email1: {
    subject: '[Specific Business Outcome] for [Company Name]',
    body: `Hi [First Name],

I led [Initiative] at [Previous Company], where I [Measurable Achievement]. At [Previous Company], I [Second Measurable Achievement]. At [Previous Company], I contributed to [Third Measurable Achievement].

I came across [Company Name] while researching [Relevant Industry or Business Activity] and noticed that [Verified Business Signal].

Based on what I've seen, I believe there's an opportunity to [Specific Business Improvement]. I can help your team achieve this through [Relevant Services or Execution Approach].

You can check out some of my previous work here: [Portfolio Link].

I'd love to have a short conversation about how I can help [Company Name] achieve [Desired Business Outcome].

Thanks,
[Full Name]
LinkedIn: [LinkedIn Profile]
Website: [Personal Website]`
  },
  email2: {
    subject: 'Re: [Original Email Subject]',
    body: `Hi [First Name],

I spent some more time looking at [Company Name] and identified an opportunity around [Specific Business Area].

One of the things I'd recommend is [Specific Recommendation]. I'd approach this by [Practical Execution Approach], with the goal of [Desired Business Outcome].

I've attached a short Loom video explaining how I'd approach this for your business: [Loom Video Link].

I'd love to hear your thoughts.

Thanks,
[Full Name]`
  },
  email3: {
    subject: 'Re: [Original Email Subject]',
    body: `Hi [First Name],

If [Business Objective] is something your team is currently prioritising, we could start with a small project focused on [Specific Deliverable].

Over [Project Duration], I could help your team [Project Scope], and we could measure the results against [Relevant Success Metrics] before deciding whether to expand.

I've attached another short Loom video showing what this could look like for [Company Name]: [New Loom Video Link].

Would you be open to exploring this?

Thanks,
[Full Name]`
  }
};

export function templateSet(type) {
  return type === 'client' ? CLIENT_TEMPLATES : JOB_TEMPLATES;
}
