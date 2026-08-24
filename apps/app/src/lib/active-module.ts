export const getActiveModule = (pathname: string): string => {
  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) return 'dashboard'
  if (
    pathname === '/settings' ||
    pathname === '/settings/branding' ||
    pathname === '/settings/receipts' ||
    pathname === '/settings/finance' ||
    pathname === '/settings/currencies'
  ) {
    return 'settings'
  }
  const modulePrefixes: Array<{ name: string; matches: string[] }> = [
    { name: 'students', matches: ['/students', '/student'] },
    { name: 'enrollments', matches: ['/enrollments'] },
    { name: 'payments', matches: ['/paiement', '/payments'] },
    { name: 'finance', matches: ['/fees', '/cashbook', '/overdue', '/derogations'] },
    { name: 'reports', matches: ['/reports'] },
    {
      name: 'administration',
      matches: ['/academic', '/school-years', '/guardians', '/users', '/sync'],
    },
    { name: 'settings', matches: ['/settings'] },
  ]
  for (const entry of modulePrefixes) {
    if (entry.matches.some(m => pathname === m || pathname.startsWith(`${m}/`))) {
      return entry.name
    }
  }
  return 'dashboard'
}
