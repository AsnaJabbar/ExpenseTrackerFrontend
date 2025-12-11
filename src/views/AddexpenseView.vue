<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import useVuelidate from '@vuelidate/core'
import { required, numeric, helpers } from '@vuelidate/validators'
import Menu from '@/components/Menu.vue'

interface Expenses {
    id?: string
    name: string
    amount: string
    category: string
    date: string
}

const expenses = ref<Expenses[]>([])
const expenseForm = ref<Expenses>({ name: '', amount: '', category: '', date: '' })

const rules = {
    expenseForm: {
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
}

const v$ = useVuelidate(rules, { expenseForm })

const errorMessage = ref('')
const successMessage = ref('')
const categories = ref<{ id: string; name: string }[]>([])
const router = useRouter()
const searchQuery = ref<string>('')
const sortKey = ref<string>('name')
const sortOrder = ref<'asc' | 'desc'>('asc')
const isLoading = ref(false)
const currentPage = ref(1)
const perPage = 5

// Search, Sort, and Pagination Logic
const filteredData = computed(() => {
    const query = searchQuery.value.toLowerCase()
    const sortedExpenses = expenses.value
        .filter(expense => 
            expense.name.toLowerCase().includes(query) ||
            expense.amount.includes(query) || 
            expense.category.toLowerCase().includes(query) ||
            expense.date.includes(query)
        )
        .sort((a, b) => {
            const aValue = a[sortKey.value]
            const bValue = b[sortKey.value]
            if (sortOrder.value === 'asc') {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
            } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
            }
        })

    const start = (currentPage.value - 1) * perPage
    const end = start + perPage
    return sortedExpenses.slice(start, end)
})

const goToEditExpense = (expenseId: string) => {
    router.push({ name: 'EditexpenseView', params: { id: expenseId } })
}

const deleteExpense = async (expenseId: string) => {
    if (!confirm('Are you sure you want to delete this expense?')) {
        return
    }

    const token = localStorage.getItem('token')
    try {
        const response = await fetch(`http://localhost:8000/api/expense/destroy/${expenseId}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        })

        if (!response.ok) throw new Error('Failed to delete expense')

        expenses.value = expenses.value.filter((expense) => expense.id !== expenseId)
        successMessage.value = 'Expense deleted successfully!'
    } catch (error) {
        console.error('Error deleting expense:', error)
        errorMessage.value = 'Failed to delete expense.'
    }
}

const fetchCategories = async () => {
    try {
        const token = localStorage.getItem('token')
        const response = await fetch('http://localhost:8000/api/category/list', {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })

        if (!response.ok) throw new Error('Failed to fetch categories')
        categories.value = await response.json()
    } catch (error) {
        console.error('Error fetching categories:', error)
    }
}

const fetchExpenses = async () => {
    try {
        isLoading.value = true
        const token = localStorage.getItem('token')
        const response = await fetch('http://localhost:8000/api/expense/index', {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })

        if (!response.ok) throw new Error('Failed to fetch expenses')

        const data = await response.json()
        expenses.value = data.data
    } catch (error) {
        console.error('Error fetching expenses:', error)
    } finally {
        isLoading.value = false
    }
}

const goToPage = (page: number) => {
    currentPage.value = page
}

onMounted(() => {
    fetchCategories()
    fetchExpenses()
})

const handleRegister = async () => {
    v$.value.$touch()
    const isFormCorrect = await v$.value.$validate()
    if (!isFormCorrect) return

    try {
        const formData = new FormData()
        formData.append('name', expenseForm.value.name)
        formData.append('amount', expenseForm.value.amount)
        formData.append('category', expenseForm.value.category)
        formData.append('date', expenseForm.value.date)

        const token = localStorage.getItem('token')
        const response = await fetch('http://localhost:8000/api/expense/create', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        })

        const data = await response.json()
        if (data.success) {
            router.push('/dashboard')
        } else {
            errorMessage.value = data.message
        }
    } catch (error) {
        errorMessage.value = error.message || 'An error occurred. Please try again.'
        console.error('Error:', error)
    }
}
</script>

<template>
    <div class="container-fluid">
        <div class="container">
            <Menu />
            
            <!-- Form Card -->
            <div class="card mb-4">
                <div class="card-body">
                    <h4 class="text-center mb-4">Expense Tracker</h4>
                    <form @submit.prevent="handleRegister" novalidate id="expense-form" class="row g-3">
                        <div class="col-md-6">
                            <input type="text" id="expense-name" v-model="expenseForm.name" class="form-control"
                                placeholder="Expense Name">
                            <p v-for="error of v$.expenseForm.name.$errors" class="error">
                                <strong>{{ error.$message }}</strong>
                            </p>
                        </div>
                        <div class="col-md-6">
                            <input type="number" id="expense-amount" v-model="expenseForm.amount" class="form-control"
                                placeholder="Amount">
                            <p v-for="error of v$.expenseForm.amount.$errors" class="error">
                                <strong>{{ error.$message }}</strong>
                            </p>
                        </div>
                        <div class="col-md-6">
                            <select id="expense-category" class="form-select" v-model="expenseForm.category">
                                <option value="" disabled selected>Select Category</option>
                                <option value="Food">Food</option>
                                <option value="Transport">Transport</option>
                                <option value="Entertainment">Entertainment</option>
                                <!-- Dynamically fetched options -->
                                <option v-for="cat in categories" :key="cat.id" :value="cat.name">{{ cat.name }}</option>
                            </select>
                            <p v-for="error of v$.expenseForm.category.$errors" class="error">
                                <strong>{{ error.$message }}</strong>
                            </p>
                        </div>
                        <div class="col-md-6">
                            <input type="date" id="expense-date" class="form-control" v-model="expenseForm.date">
                            <p v-for="error of v$.expenseForm.date.$errors" class="error">
                                <strong>{{ error.$message }}</strong>
                            </p>
                        </div>
                        <div class="col-12 text-center">
                            <button type="submit" class="btn btn-primary">Add Expense</button>
                            <div v-if="errorMessage" class="errormessage">{{ errorMessage }}</div>
                            <div v-if="successMessage" class="successmessage">{{ successMessage }}</div>
                        </div>
                    </form>
                </div>
            </div>

            <div v-if="isLoading" class="spinner-overlay">
                <div class="spinner"></div>
            </div>

            <div v-else class="card">
                <div class="card-body">
                    <div class="row mb-3">
                        <div class="col-12">
                            <input type="text" v-model="searchQuery" placeholder="Search..." class="search-input" />
                        </div>
                    </div>
                    <table id="expense" class="table table-bordered table-striped table-hover">
                        <thead>
                            <tr>
                                <th @click="sortKey = 'name'; sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'" style="cursor: pointer;">
                                    Expense Name
                                    <span v-if="sortKey === 'name'">{{ sortOrder === 'asc' ? '🔼' : '🔽' }}</span>
                                </th>
                                <th @click="sortKey = 'amount'; sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'" style="cursor: pointer;">
                                    Amount
                                    <span v-if="sortKey === 'amount'">{{ sortOrder === 'asc' ? '🔼' : '🔽' }}</span>
                                </th>
                                <th @click="sortKey = 'category'; sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'" style="cursor: pointer;">
                                    Category
                                    <span v-if="sortKey === 'category'">{{ sortOrder === 'asc' ? '🔼' : '🔽' }}</span>
                                </th>
                                <th @click="sortKey = 'date'; sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'" style="cursor: pointer;">
                                    Date
                                    <span v-if="sortKey === 'date'">{{ sortOrder === 'asc' ? '🔼' : '🔽' }}</span>
                                </th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                           
                            <tr v-for="expense in filteredData" :key="expense.id">
                                <td>{{ expense.name }}</td>
                                <td>{{ expense.amount }}</td>
                                <td>{{ expense.category }}</td>
                                <td>{{ expense.date }}</td>
                                <td>
                                    <button @click="goToEditExpense(expense.id)" class="btn btn-info">Edit</button>
                                    <button @click="deleteExpense(expense.id)" class="btn btn-danger">Delete</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <button @click="goToPage(currentPage - 1)" :disabled="currentPage === 1">Previous</button>
                    <span>Page {{ currentPage }} of {{ Math.ceil(expenses.length / perPage) }}</span>
                    <button @click="goToPage(currentPage + 1)" :disabled="currentPage === Math.ceil(expenses.length / perPage)">Next</button>
                </div>
            </div>
        </div>
    </div>
</template>




<style>

.error {
    color: brown;
    margin-top: 10px;
}

.container {
    padding: 20px;
    margin-left: 300px;
}

.card {
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.card-body {
    padding: 20px;
}

.search-input {
    margin-bottom: 1rem;
    padding: 0.5rem;
    width: 100%;
    border: 1px solid #ced4da;
    border-radius: 4px;
}

.errormessage {
    color: red;
}

.successmessage {
    color: green;
}


.sidebar {
    width: 250px;
    background-color: #f4f4f4;
    padding: 20px;
    box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
    position: fixed;
    height: 100%;
    top: 0;
    left: 0;
}
.search-input {
  margin-bottom: 1rem;
  padding: 0.5rem;
  width: 100%;
}
.sidebar ul {
    list-style: none;
    padding: 0;
}

.sidebar ul li {
    margin-bottom: 10px;
}

.sidebar ul li a {
    text-decoration: none;
    color: #333;
    font-weight: bold;
}

.error {
    color: brown;
    margin-top: 10px;
}

.container {
    padding: 20px;
    margin-left: 300px;
}
</style>