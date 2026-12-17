import axios from "axios"




export async function markNotifyRead(notifyId: string): Promise<any> {

    const token = localStorage.getItem('userToken')
    if (!token)
        throw new Error('login forst')

    const { data } = await axios.patch(`${import.meta.env.VITE_API_URL}/notifications/${notifyId}/read`, null, {
        headers: {
            AUTHORIZATION: `Bearer ${token}`
        }
    })

    return data
}

export async function markAllRead(): Promise<any> {

    const token = localStorage.getItem('userToken')
    if (!token)
        throw new Error('login forst')

    const { data } = await axios.patch(`${import.meta.env.VITE_API_URL}/notifications/read-all`, null, {
        headers: {
            AUTHORIZATION: `Bearer ${token}`
        }
    })

    return data
}