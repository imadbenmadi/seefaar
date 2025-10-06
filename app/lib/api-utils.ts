export const getBaseUrl = () => {
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
}

export const createUrl = (path: string) => {
  return `${getBaseUrl()}${path}`
}

export async function fetchApi(path: string, options = {}) {
  const res = await fetch(createUrl(path), {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`)
  }
  
  return res.json()
} 