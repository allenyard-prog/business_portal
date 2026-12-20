export const applicationStatuses = {
  new: 'New',
  in_review: 'In review',
  interview: 'Interview',
  hired: 'Hired',
  rejected: 'Rejected',
};

export const accessTransitions = {
  pending: { approved: 'Approve', rejected: 'Reject' },
  approved: { revoked: 'Revoke' },
  rejected: { approved: 'Restore access' },
  revoked: { approved: 'Restore access' },
};

export const jobStatuses = { draft: 'Draft', published: 'Published', archived: 'Archived' };
