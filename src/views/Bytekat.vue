<script setup lang="ts">
import { ref } from 'vue';


const message = ref('Hello Guys....');
const clicked = ref(false);

const names = ref(['dsdsd','dsdsdsdsdsd','efefefe']);

function toggle(){
    clicked.value = !clicked.value;
}
</script>

<template>
    <h2>Bytekat</h2>
    <h4 v-if="clicked">{{ message }}</h4>
    <h4 v-else>Not Clicked</h4>

    <input type="text" v-model="message">
    <button @click="toggle">Toggle</button>

    <ul>
        <li v-for="(name,index) in names">
            <input v-model="names[index]">
        </li>
    </ul>
</template>

<style>

</style>