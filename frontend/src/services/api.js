
const API_URL = import.meta.env.VITE_API_URL

const api = async (endpoint, options = {}) => {
  const token =
    localStorage.getItem('token') ||
    sessionStorage.getItem('token')

  const isFormData = options.body instanceof FormData

  const headers = {
    ...(!isFormData && {
      'Content-Type': 'application/json',
    }),
    ...(token && {
      Authorization: `Bearer ${token}`,
    }),
    ...options.headers,
  }

  // Let the browser set the multipart boundary.
  if (isFormData) {
    delete headers['Content-Type']
    delete headers['content-type']
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong.')
  }

  return data
}

export default api
