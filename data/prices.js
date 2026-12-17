// Replace the entire sheet only after checking the source and permission to publish.
// asOf is the actual Sydney ISO 8601 timestamp with seconds and +10:00 or +11:00.
// Rows require grain, grade, zone, basis (including GST basis) and numeric audPerTonne.
window.GRAIN_DESK_BIDS = {approved:false,asOf:"",source:"",rows:[]};
