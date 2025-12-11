<script setup>
import Menu from '@/components/Menu.vue';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import BarChart from './BarChart.vue';

const name = ref('');
const expenses = ref([]);
const total = ref('');
const isLoading = ref(false);
const router = useRouter();
//edit 

onMounted(async () => {
    try {
        isLoading.value = true;
        const token = localStorage.getItem('token');

        

        const [expensesResponse, userResponse] = await Promise.all([
            fetch('http://localhost:8000/api/total-expenses', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }),
            fetch('http://localhost:8000/api/user', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
        ]);

        if (!expensesResponse.ok || !userResponse.ok) {
            throw new Error('Failed to fetch data');
        }

        const [expensesData, userData] = await Promise.all([
            expensesResponse.json(),
            userResponse.json()
        ]);
        
        

        name.value = userData.name || 'User';
        total.value = expensesData.data.total; 

        
    } catch (error) {
        console.error('Error fetching data:', error);
    } finally {
        isLoading.value = false;
    }
});


</script>
<template>
    <div class="container-fluid">

        <Menu />


        <main class="main-content mt-4">
            <div v-if="isLoading" class="spinner-overlay">
                <div class="spinner"></div>
            </div>
            <h1 v-else>Hello <strong>{{ name }}</strong></h1>
            <p>Welcome to your dashboard...</p>
            <p>Total Expenses:<Strong>${{ total }}</Strong></p>
            <BarChart />

        </main>





    </div>
</template>


<style scoped>
.container-fluid {
    height: 100vh;
    margin: 0;
}

.container {
    padding: 20px;
    margin-left: 300px;
    /* Offset for fixed sidebar */
}

.main-content {

    padding: 20px;
    margin: auto;
}

h1,
p {
    margin-left: 300px;
    font-size: 24px;
    color: #333;
}

.spinner-overlay {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    width: 100vw;
    background-color: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
}

/* Spinner styling */
.spinner {
    border: 4px solid rgba(0, 0, 0, 0.1);
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border-left-color: #3498db;
    animation: spin 1s ease infinite;
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}
</style>