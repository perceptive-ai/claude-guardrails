function makeUser(name: string): { name: string } {
  return { name };
}

function makeAdmin(name: string): { name: string; admin: boolean } {
  return { ...makeUser(name), admin: true };
}
