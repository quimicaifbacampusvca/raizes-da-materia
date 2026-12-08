/** Codes are copied either alone or in the fragment of the shared invitation. */
export function roomCodeFrom(input:string):string{
  const value=input.trim()
  if(/^[0-9a-f]{8,12}$/i.test(value))return value.toUpperCase()
  return value.match(/(?:#|[?&])sala=([0-9a-f]{8,12})(?:&|$)/i)?.[1]?.toUpperCase()??''
}
