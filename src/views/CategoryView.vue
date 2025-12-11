<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import useVuelidate from '@vuelidate/core'
import { required, helpers } from '@vuelidate/validators'
import Menu from '@/components/Menu.vue'

interface Category {
    id: number
    name: string
}

const category = ref<Category>({
    id: 0,
    name: '',
})

const categories = ref<Category[]>([]) // Store fetched categories
const isEditing = ref(false) // State for editing
const editIndex = ref(-1) // Track the index of the category being edited
const isLoading =ref(false)
const rules = {
    category: {
        name: {
            required: helpers.withMessage('Name is required', required),
        },
    }
}

const v$ = useVuelidate(rules, { category })

const errorMessage = ref('')
const successMessage = ref('') // Success message for actions
const router = useRouter()

const fetchCategories = async () => {
    try {
        isLoading.value = true;
        const token = localStorage.getItem('token')
        const response = await fetch('http://localhost:8000/api/category/list', {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })

        if (!response.ok) throw new Error('Failed to fetch categories')

        const data = await response.json()
        categories.value = data
        console.log("Categories fetched and set:", categories.value)

    } catch (error) {
        console.error('Error fetching categories:', error)
    }finally{
        isLoading.value =false;
    }
}

const deleteCategory = async (categoryId: number) => {
    if (!confirm('Are you sure you want to delete this category?')) {
        return
    }

    const token = localStorage.getItem('token')

    try {
        const response = await fetch(`http://localhost:8000/api/category/destroy/${categoryId}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        })

        if (!response.ok) throw new Error('Failed to delete category')

        categories.value = categories.value.filter((category) => category.id !== categoryId)
        errorMessage.value = '' // Clear error message if successful
        successMessage.value = 'Category deleted successfully.' // Success message
    } catch (error) {
        console.error('Error deleting category:', error)
        errorMessage.value = 'Failed to delete category.'
    }
}

const handleAddOrEdit = async () => {
    v$.value.$touch()
    const isFormCorrect = await v$.value.$validate()
    if (!isFormCorrect) return

    try {
        const formData = new FormData()
        formData.append('name', category.value.name)
        const token = localStorage.getItem('token')
        let response;

        if (isEditing.value) {
            // If editing, send PUT request
            response = await fetch(`http://localhost:8000/api/category/update/${category.value.id}`, {
                method: 'POST',
                body: formData,
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
        } else {
            // If adding, send POST request
            response = await fetch('http://localhost:8000/api/category', {
                method: 'POST',
                body: formData,
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
        }

        const data = await response.json()
        if (data.success && data.category) {
            if (isEditing.value) {
                // Update the category in the list
                categories.value[editIndex.value].name = data.category.name
                successMessage.value = 'Category updated successfully.'
            } else {
                // Add new category to the list
                categories.value.push(data.category)
                successMessage.value = 'Category added successfully.'
            }
            category.value.name = '' // Reset form
            isEditing.value = false // Reset editing state
            editIndex.value = -1 // Reset edit index
        } else {
            errorMessage.value = data.message || 'An error occurred. Please try again.'
        }
    } catch (error) {
        errorMessage.value = error.message || 'An error occurred. Please try again.'
        console.error('error:', error)
    }
}

const editCategory = (cat: Category, index: number) => {
    category.value = { ...cat }
    isEditing.value = true
    editIndex.value = index // Track the index of the category being edited
}

onMounted(fetchCategories)
</script>

<template>
    <div class="container-fluid">
        <Menu />
        <div class="container">
            <div class="row">
                <!-- Card for Add/Edit Category -->
                <div class="card mb-4">
                    <div class="card-body">
                        <h4 class="text-center mb-4">{{ isEditing ? 'Edit' : 'Add' }} Category</h4>
                        <form @submit.prevent="handleAddOrEdit" novalidate id="category-form" class="row g-3">
                            <div class="col-md-6">
                                <input type="text" id="category-name" v-model="category.name" class="form-control"
                                    placeholder="Category Name" />
                                <p v-for="error of v$.category.name.$errors" class="error">
                                    <strong>{{ error.$message }}</strong>
                                </p>
                            </div>

                            <div class="col-12 text-center">
                                <button type="submit" class="btn btn-primary">{{ isEditing ? 'Update' : 'Add Category' }}</button>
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
                        <h4 class="mt-4">Categories</h4>
                        <table class="table table-bordered mt-3">
                            <thead>
                                <tr>
                                    <th>SI NO</th> <!-- New column for Serial Number -->
                                    <th>Name</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(cat, index) in categories" :key="cat.id">
                                    <td>{{ index + 1 }}</td>
                                    <td>{{ cat.name }}</td>
                                    <td>
                                        <button @click="editCategory(cat, index)" class="btn btn-info btn-sm">Edit</button>
                                        <button @click="deleteCategory(cat.id)" class="btn btn-danger btn-sm">Delete</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.container-fluid {
    height: 100vh;
    margin: 0;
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

.container {
    padding: 20px;
    margin-left: 250px;
}

h1, h2 {
    color: #333;
}

.error {
    color: brown;
    margin-top: 10px;
}

.successmessage {
    color: green;
    margin-top: 10px;
}

.table {
    margin-top: 20px;
}

.errormessage {
    color: red;
    margin-top: 10px;
}
</style>
