export const wasteStatuses = Object.freeze({
  pending: 'Submitted', approved: 'Approved', in_progress: 'Cleanup in Progress',
  completed: 'Cleaned & Confirmed', rejected: 'Rejected',
})

export const wasteTransitions = Object.freeze({
  pending: ['approved', 'rejected'], approved: ['in_progress', 'rejected'],
  in_progress: ['completed', 'rejected'], completed: [], rejected: [],
})
