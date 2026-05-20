export function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }
  
  export function formatDateTime(date) {
    if (!date) return "-";
  
    if (date?.toDate) {
      return date.toDate().toLocaleString();
    }
  
    return new Date(date).toLocaleString();
  }