import axios from "axios"
import type { NotifyRes } from "../interfaces/notify-res.interface"




export async function getNotification(unread = false): Promise<NotifyRes> {

    const token = localStorage.getItem('userToken')
    if (!token)
        throw new Error('login forst')

    const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/notifications?unread=${unread}&page=1&limit=10`, {
        headers: {
            AUTHORIZATION: `Bearer ${token}`
        }
    })

    return data
}
