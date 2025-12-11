<template>
    <div class="container">
        <div class="row">
           
            <div class="col-md-6">
                <div class="card">
                    <Bar v-if="chartData" :data="chartData" :options="chartOptions"
                        style="display:block; box-sizing: border-box; height: 400px; width:400px;" />
                </div>
            </div>
            
            <div class="col-md-6">
                <div class="card">
                    <Pie v-if="pieChartData" :data="pieChartData" :options="pieChartOptions"
                        style="display: block; box-sizing: border-box; height: 400px; width:400px;" />
                </div>
            </div>
        </div>
        <div class="row">
           
            <div class="col-auto mt-4">
                <div class="card">
                    <Line v-if="lineChartData" :data="lineChartData" :options="lineChartOptions"
                        style="display: block; box-sizing: border-box; height: 400px; width:400px;" />
                </div>
            </div>
            <div class="col-auto mt-4">
                <div class="card">
                    <Line v-if="lastWeekData" :data="lastWeekData" :options="lastWeekDataOptions"
                        style="display: block; box-sizing: border-box; height: 400px; width:400px;" />
                </div>
            </div>
        </div>
    </div>
</template>



<script setup>
import { ref, onMounted } from 'vue';
import { Bar, Pie, Line } from 'vue-chartjs';
import {
    Chart as ChartJS,
    Title,
    Tooltip,
    Legend,
    BarElement,
    ArcElement,
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
} from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, BarElement, ArcElement, LineElement, PointElement, CategoryScale, LinearScale);

// Reactive references for chart data and options
const chartData = ref(null);
const chartOptions = {
    responsive: true,
    plugins: {
        legend: { position: 'top' },
        title: { display: true, text: 'Monthly Sales Data (Bar Chart)' },
    },
};

const pieChartData = ref(null);
const pieChartOptions = {
    responsive: true,
    plugins: {
        legend: { position: 'top' },
        title: { display: true, text: 'Expense Distribution (Pie Chart)' },
    },
};

const lineChartData = ref(null);
const lineChartOptions = {
    responsive: true,
    plugins: {
        legend: { position: 'top' },
        title: { display: true, text: 'Expense Distribution (Line Chart)' },
    },
};
const lastWeekData = ref(null);
const lastWeekDataOptions = {
    responsive: true,
    plugins: {
        legend: { position: 'top' },
        title: { display: true, text: 'Expense Distribution (Line Chart)' },
    },
};

// Fetch data from API with Authorization header
const fetchData = async () => {
    try {
    const token = localStorage.getItem('token'); // Ensure token is available
    const headers = { Authorization: `Bearer ${token}` };

    // Fetch both chart data and line chart data concurrently
    const [chartResponse, lineChartResponse,lastweekResponse] = await Promise.all([
        fetch('http://localhost:8000/api/chart-data', { method: 'GET', headers }),
        fetch('http://localhost:8000/api/line-chart', { method: 'GET', headers }),
        fetch('http://localhost:8000/api/lastweekdata',{ method: 'GET', headers })
    ]);

    // Check if both responses are OK
    if (!chartResponse.ok || !lineChartResponse.ok|| !lastweekResponse.ok) {
        throw new Error(`HTTP error! Status: ${chartResponse.status}, ${lineChartResponse.status},${lastweekResponse.status}`);
    }

    // Parse JSON data from both responses
    const [chartDataResponse, lineChartDataResponse,lastweekDataResponse] = await Promise.all([
        chartResponse.json(),
        lineChartResponse.json(),
        lastweekResponse.json()
    ]);
    const ChartDataContent = chartDataResponse.data.original; // Access the original part where labels and data reside

    // Set chartData for Bar Chart
    chartData.value = {
        labels: ChartDataContent.labels,
        datasets: [
            {
                label: 'Sales',
                backgroundColor: '#42A5F5',
                data: ChartDataContent.data.map(Number),
            },
        ],
    };

    // Set pieChartData for Pie Chart
    pieChartData.value = {
        labels: ChartDataContent.labels,
        datasets: [
            {
                label: 'Expenses',
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56'],
                data: ChartDataContent.data.map(Number),
            },
        ],
    };

    // Set lineChartData for Line Chart
    
const lineChartDataContent = lineChartDataResponse.data.original; // Access the original part where labels and data reside

lineChartData.value = {
    labels: lineChartDataContent.labels,
    datasets: [
        {
            label: 'Expense',
            borderColor: '#36A2EB',
            backgroundColor: 'rgba(54, 162, 235, 0.2)',
            data: lineChartDataContent.data.map(Number), // Convert each data point to a number if needed
            fill: true,
        },
    ],

};

// Extract the original data content from the response
const lastWeekDataContent = lastweekDataResponse.data.original;

// Log the content to verify its structure
console.log('Last Week Data Content:', lastWeekDataContent);

// Check if lastWeekDataContent is defined and has the expected structure
if (lastWeekDataContent && lastWeekDataContent.expenses) {
    lastWeekData.value = {
        labels: lastWeekDataContent.expenses.map(expense => expense.labels),
        datasets: [
            {
                label: 'Expense',
                borderColor: '#36A2EB',
                backgroundColor: 'rgba(54, 162, 235, 0.2)',
                data: lastWeekDataContent.expenses.map(expense => Number(expense.data)),
                fill: true,
            },
        ],
    };
} else {
    console.error('Error: lastWeekDataContent or expenses data is missing in the response.');
}

} catch (error) {
    console.error('Error fetching chart data:', error);
}

};

// Call fetchData when the component is mounted
onMounted(fetchData);
</script>


<!-- <style> -->
<!-- .chardcard{
    width: 350px;
    height: 350px;
}

</style> -->