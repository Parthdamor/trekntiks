// Debug script for ticket selection issue
// Run this in browser console on EventDetails page

console.log('🔍 Debugging Ticket Selection...\n');

// Check if React components are loaded
console.log('1. React Components Check:');
console.log('   - React:', typeof React !== 'undefined' ? '✅ Loaded' : '❌ Not found');
console.log('   - ReactDOM:', typeof ReactDOM !== 'undefined' ? '✅ Loaded' : '❌ Not found');

// Check for select element
const selectElement = document.querySelector('select');
console.log('\n2. Select Element Check:');
console.log('   - Select found:', selectElement ? '✅ Yes' : '❌ No');
if (selectElement) {
    console.log('   - Options count:', selectElement.options.length);
    console.log('   - Current value:', selectElement.value);
    console.log('   - Options:', Array.from(selectElement.options).map(opt => opt.value + ' - ' + opt.text));
}

// Check for input element
const inputElement = document.querySelector('input[type="number"]');
console.log('\n3. Number Input Check:');
console.log('   - Input found:', inputElement ? '✅ Yes' : '❌ No');
if (inputElement) {
    console.log('   - Current value:', inputElement.value);
    console.log('   - Min:', inputElement.min);
    console.log('   - Max:', inputElement.max);
}

// Check for plus/minus buttons
const plusButton = document.querySelector('button:contains("+")');
const minusButton = document.querySelector('button:contains("−")');
console.log('\n4. Plus/Minus Buttons Check:');
console.log('   - Plus button found:', plusButton ? '✅ Yes' : '❌ No');
console.log('   - Minus button found:', minusButton ? '✅ Yes' : '❌ No');

// Check for debug info
const debugInfo = document.querySelector('.text-blue-600');
console.log('\n5. Debug Info Check:');
console.log('   - Debug div found:', debugInfo ? '✅ Yes' : '❌ No');
if (debugInfo) {
    console.log('   - Debug text:', debugInfo.textContent);
}

// Test select functionality
console.log('\n6. Testing Select Functionality:');
if (selectElement) {
    try {
        selectElement.value = '5';
        selectElement.dispatchEvent(new Event('change', { bubbles: true }));
        console.log('   - Select test: ✅ Changed to 5');
    } catch (error) {
        console.log('   - Select test: ❌ Error:', error.message);
    }
}

// Test input functionality
console.log('\n7. Testing Input Functionality:');
if (inputElement) {
    try {
        inputElement.value = '10';
        inputElement.dispatchEvent(new Event('input', { bubbles: true }));
        console.log('   - Input test: ✅ Changed to 10');
    } catch (error) {
        console.log('   - Input test: ❌ Error:', error.message);
    }
}

// Check CSS classes
console.log('\n8. CSS Classes Check:');
const inputClass = document.querySelector('.input');
console.log('   - .input class found:', inputClass ? '✅ Yes' : '❌ No');

// Check for JavaScript errors
console.log('\n9. Console Errors Check:');
console.log('   - Check browser console for any red errors');
console.log('   - Look for React warnings or errors');

console.log('\n✅ Debug complete! Check results above.');
console.log('💡 If dropdown still not working, try:');
console.log('   1. Hard refresh: Ctrl + Shift + R');
console.log('   2. Clear browser cache');
console.log('   3. Try different browser');
console.log('   4. Check network tab for failed requests');