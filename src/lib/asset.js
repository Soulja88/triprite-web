// Path to a file in the public folder that works both on the live site (base '/') and in the double-click copy (base './').
export const asset = (path) => import.meta.env.BASE_URL + path
