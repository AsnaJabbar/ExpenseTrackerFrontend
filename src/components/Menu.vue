<template>
    <aside class="sidebar">
    <ul>
        <li>
            <RouterLink to="/dashboard">Dashboard</RouterLink>
        </li>
        <li><RouterLink to="/Addexpense">Expenses</RouterLink></li>
        <li><RouterLink to="/category">Categories</RouterLink></li>
        <li><button @click="logout" class="link-button">Logout</button></li>
    </ul>
</aside>
</template>


<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()

    // Logout function
const logout = async () => {
    try {
        const token = localStorage.getItem('token')

        const response = await fetch('http://localhost:8000/api/logout', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            localStorage.removeItem('token')
            router.push('/login') 
        } else {
            console.error('Failed to log out')
        }
    } catch (error) {
        console.error('Error during logout:', error)
    }
}
</script>