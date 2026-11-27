export function buildTemplateValues(ctx, row, title, liveHeaders, contactNumber = 1) {
  const p = ctx.profile;
  const s = ctx.search;
  const achievements = p.achievements.length ? p.achievements : [''];
  const companyHeader = title === 'Agents B' ? 'Company Name' : 'Company Name';
  const roleHeader = title === 'Agents B' ? 'Role' : 'Services Offered';
  const company = String(row[liveHeaders.indexOf(companyHeader)] ?? '');
  const role = String(row[liveHeaders.indexOf(roleHeader)] ?? s.roles[0] ?? s.services[0] ?? '');
  const notes = String(row[liveHeaders.indexOf('Notes')] ?? '');
  const originalSubject = notes.match(/Subject:\s*(.*)/i)?.[1]?.trim() ?? `${role} at ${company}`;
  const skills = p.skills.length ? p.skills : s.services;
  const contactNameHeader = title === 'Agents B'
    ? `Decision Maker ${contactNumber} Name`
    : contactNumber === 1 ? 'Founder Name' : contactNumber === 2 ? 'Second Contact Name' : 'Third Contact Name';
  const first = String(row[liveHeaders.indexOf(contactNameHeader)] ?? '').split(/\s+/)[0] ?? '';

  return {
    'First Name': first,
    'Full Name': p.name,
    'Company Name': company,
    'Desired Role': role,
    'Role': role,
    'Original Email Subject': originalSubject,
    'Initiative or Responsibility': achievements[0],
    'Measurable Achievement': achievements[0],
    'Second Measurable Achievement': achievements[1] ?? achievements[0],
    'Third Measurable Achievement': achievements[2] ?? achievements[0],
    'Previous Company': p.previousCompany,
    'Number of Years': p.yearsExperience,
    'Professional Field': p.professionalField,
    'Relevant Industries': s.industries.join(', '),
    'Career Direction or Professional Goal': p.careerDirection,
    'Relevant Skill': skills[0] ?? '',
    'Relevant Skills': skills.slice(0, 4).join(', '),
    'Portfolio Link': p.portfolioLink,
    'LinkedIn Profile': p.linkedin,
    'Personal Website': p.website,
    'Desired Business Outcome': p.outcomeStatements[0] ?? '',
    'Call to Action': p.engagementTypes.length ? `review a ${p.engagementTypes[0]} arrangement with you` : 'have a short conversation',
    'Preferred Employment or Engagement Types': p.engagementTypes.join(' or '),
    'Relevant Expertise': skills.join(', '),
    'Relevant Accomplishment': achievements[0],
    'Second Relevant Accomplishment': achievements[1] ?? achievements[0],
    'Third Relevant Accomplishment': achievements[2] ?? achievements[0],
    'Fourth Relevant Accomplishment': achievements[2] ?? achievements[0],
    'Relevant Companies or Industries': s.industries.join(', '),
    'Verified Business Signal': s.industries[0] ?? '',
    'Specific Business Improvement': p.outcomeStatements[0] ?? '',
    'Relevant Services or Execution Approach': s.services.join(', '),
    'Specific Business Area': s.services[0] ?? '',
    'Specific Recommendation': p.outcomeStatements[0] ?? '',
    'Practical Execution Approach': s.services[0] ?? '',
    'Specific Deliverable': s.services[0] ?? '',
    'Project Duration': 'four weeks',
    'Project Scope': s.services.join(', '),
    'Relevant Success Metrics': p.outcomeStatements.join(', '),
    'Loom Video Link': s.loomLinks[0] ?? ''
  };
}
