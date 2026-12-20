const API_URL = "http://127.0.0.1:8000"
const TOKEN_KEY = "token"
const LOGIN_URL = new URL("../login.html", document.currentScript.src).href

function getToken() { 
    const token = localStorage.getItem(TOKEN_KEY)
    return token
}


function setToken(token) {
    localStorage.setItem(TOKEN_KEY, token)
}


function removeToken() {
    localStorage.removeItem(TOKEN_KEY)
}


async function apiFetch(path, options = {}) {
    const headers = {}
    const token = getToken()
    if (token) {
        headers["Authorization"] = `Bearer ${token}`
    }

    if (options.body && typeof(options.body) !== "string") {
        options.body = JSON.stringify(options.body)
        headers["Content-Type"] = "application/json"
    }

    let response
    try {
        response = await fetch(API_URL + path, {
            ...options,
            headers: { ...headers, ...options.headers }
        })
    } catch {
        throw new Error("Нет связи с сервером")
    }

    if (response.status === 401 && token) {
        removeToken()
        window.location.href = LOGIN_URL
        throw new Error("Сессия истекла")
    }

    if (!response.ok) {
        const data = await response.json().catch(() => null)
        if (typeof(data?.detail) === "string") {
            const data_detail = data?.detail
            throw new Error(data_detail)
        }
        else {
            throw new Error("Проверьте введённые данные")
        }
    }

    if (response.status === 204) {
        return null
    } else {
        return await response.json()
    }
}
