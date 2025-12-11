<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router'; // Import useRouter and useRoute
import useVuelidate from '@vuelidate/core';
import { required, email, minLength, helpers, numeric } from '@vuelidate/validators';
import Menu from '@/components/Menu.vue';

interface Expenses {
    name: string;
    amount: string;
    category: string;
    date: string;
}

const expenses = ref<Expenses>({
    name: '',
    amount: '',
    category: '',
    date: '',
});

const rules = {
    expenses: {
        name: {
            required: helpers.withMessage('Name is required', required),
        },
        amount: {
            required: helpers.withMessage('Amount is required', required),
            numeric: helpers.withMessage('Amount must be a valid number', numeric),
        },
        category: {
            required: helpers.withMessage('Category is required', required),
        },
        date: {
            required: helpers.withMessage('Date is required', required),
        },
    },
};

const v$ = useVuelidate(rules, { expenses });
const errorMessage = ref('');
const successMessage = ref(''); 
const categories = ref<{ id: string; name: string }[]>([]);
const isLoading = ref(false);
const route = useRoute(); 
const router = useRouter()
const expenseId = ref<string>('');

isLoading.value = true;
const fetchExpenseData = async (id: string) => {
    
    try {
        
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:8000/api/expense/edit/${id}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
       
        if (!response.ok) throw new Error('Failed to fetch expense data');
        const data = await response.json();
       

        // Set the expense data to the form fields
        expenses.value = {
            name: data.name,
            amount: data.amount,
            category: data.category,
            date: data.date,
        };
    } catch (error) {
        console.error('Error fetching expense data:', error);
    }
    finally {
      isLoading.value = false;
    }
};

// Fetch categories on component mount
const fetchCategories = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:8000/api/category/list', {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        if (!response.ok) throw new Error('Failed to fetch categories');
        categories.value = await response.json();
    } catch (error) {
        console.error('Error fetching categories:', error);
    }
};


onMounted(async () => {
    expenseId.value = route.params.id; 
    await fetchCategories();
    await fetchExpenseData(expenseId.value); 
});

const handleRegister = async () => {
    v$.value.$touch();
    const isFormCorrect = await v$.value.$validate();
    if (!isFormCorrect) return;

    try {
        const formData = new FormData();
        formData.append('name', expenses.value.name);
        formData.append('amount', expenses.value.amount);
        formData.append('category', expenses.value.category);
        formData.append('date', expenses.value.date);
          // Log the formData for debugging
        //   console.log('Form Data:', Object.fromEntries(formData));
          
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:8000/api/expense/update/${expenseId.value}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body:formData,
        });

        if (!response.ok) throw new Error('Failed to update expense');
        const data = await response.json();
        expenses.value = data;
        // successMessage.value = 'Expense updated successfully!'; 
         router.push('/dashboard')
    } catch (error) {
        console.error('Error updating expense:', error);
        errorMessage.value = 'Failed to update expense.'; 
    }
  
};

</script>

<template>
    <div class="container-fluid">
        <div v-if="isLoading" class="spinner-overlay">
            <div class="spinner"></div>
        </div>
        <div v-else  class="container">
            <Menu/>
            <h1  class="text-center mb-4">Edit Expense</h1>
            <form @submit.prevent="handleRegister" novalidate id="expense-form" class="row g-3">
                <div class="col-md-6">
                    <input type="text" id="expense-name" v-model="expenses.name" class="form-control" placeholder="Expense Name">
                    <p v-for="error of v$.expenses.name.$errors" class="error">
                        <strong>{{ error.$message }}</strong>
                    </p>
                </div>
                <div class="col-md-6">
                    <input type="number" id="expense-amount" v-model="expenses.amount" class="form-control" placeholder="Amount">
                    <p v-for="error of v$.expenses.amount.$errors" class="error">
                        <strong>{{ error.$message }}</strong>
                    </p>
                </div>
                <div class="col-md-6">
                    <select id="expense-category" class="form-select" v-model="expenses.category">
                        
                    <option value="" disabled selected>Select Category</option>
                    <option value="Food">Food</option>
                    <option value="Transport">Transport</option>
                    <option value="Entertainment">Entertainment</option>
                        <option v-for="cat in categories" :key="cat.id" :value="cat.name">
                            {{ cat.name }}
                        </option>
                    </select>
                    <p v-for="error of v$.expenses.category.$errors" class="error">
                        <strong>{{ error.$message }}</strong>
                    </p>
                </div>
                <div class="col-md-6">
                    <input type="date" id="expense-date" class="form-control" v-model="expenses.date">
                    <p v-for="error of v$.expenses.date.$errors" class="error">
                        <strong>{{ error.$message }}</strong>
                    </p>
                </div>
                <div class="col-12 text-center">
                    <button type="submit" class="btn btn-primary">Update Expense</button>
                    <div v-if="errorMessage" class="errormessage">{{ errorMessage }}</div>
                    <div v-if="successMessage" class="successmessage">{{ successMessage }}</div> <!-- Success message display -->
                </div>
            </form>
        </div>
    </div>
</template>

<style>
.error {
    color: brown;
    margin-top: 10px;
}
.successmessage {
    color: green;
    margin-top: 10px;
}
.container {
    padding: 20px;
    margin-left: 300px; /* Offset for fixed sidebar */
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
