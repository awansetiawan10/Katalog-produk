// Data Storage - Array of Objects
let products = [
    {
        id: 1,
        name: 'Flanel',
        category: 'Kemeja',
        price: 399900,
        stock: {
            S: 10,
            M: 8,
            L: 7,
            XL: 5
        },
        status: 'Aktif'
    },
    {
        id: 2,
        name: 'Kemeja Black',
        category: 'Kemeja',
        price: 399000,
        stock: {
            S: 15,
            M: 15,
            L: 12,
            XL: 8
        },
        status: 'Aktif'
    },
    {
        id: 3,
        name: 'Zipper Black',
        category: 'Jaket',
        price: 599900,
        stock: {
            S: 8,
            M: 7,
            L: 6,
            XL: 4
        },
        status: 'Aktif'
    }
];

// Categories Data
let categories = ['Kemeja', 'Jaket', 'Celana', 'Sepatu', 'Aksesoris'];

// Current editing product ID
let editingProductId = null;

// Current deleting product ID
let deletingProductId = null;

// DOM Elements
const productsTableBody = document.getElementById('productsTableBody');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const sortSelect = document.getElementById('sortSelect');
const btnAddProduct = document.getElementById('btnAddProduct');
const productModal = document.getElementById('productModal');
const productForm = document.getElementById('productForm');
const closeModal = document.getElementById('closeModal');
const btnCancel = document.getElementById('btnCancel');
const modalTitle = document.getElementById('modalTitle');
const toast = document.getElementById('toast');
const successAlert = document.getElementById('successAlert');
const alertTitle = document.getElementById('alertTitle');
const alertMessage = document.getElementById('alertMessage');
const alertOkBtn = document.getElementById('alertOkBtn');
const totalStockDisplay = document.getElementById('totalStockDisplay');
const productDetailModal = document.getElementById('productDetailModal');
const closeDetailModal = document.getElementById('closeDetailModal');
const productDetailBody = document.getElementById('productDetailBody');
const deleteConfirmModal = document.getElementById('deleteConfirmModal');
const deleteConfirmTitle = document.getElementById('deleteConfirmTitle');
const deleteConfirmMessage = document.getElementById('deleteConfirmMessage');
const deleteCancelBtn = document.getElementById('deleteCancelBtn');
const deleteConfirmBtn = document.getElementById('deleteConfirmBtn');

// Summary Elements
const totalProdukEl = document.getElementById('totalProduk');
const rataHargaEl = document.getElementById('rataHarga');
const totalStokEl = document.getElementById('totalStok');

// Initialize App
function init() {
    populateCategoryFilter();
    renderProducts();
    updateSummary();
    setupEventListeners();
}

// Populate Category Filter Dropdown
function populateCategoryFilter() {
    categoryFilter.innerHTML = '<option value="all">Semua Kategori</option>';
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Add Product Button
    btnAddProduct.addEventListener('click', openAddModal);
    
    // Modal Close
    closeModal.addEventListener('click', closeModalHandler);
    btnCancel.addEventListener('click', closeModalHandler);
    
    // Click outside modal to close
    window.addEventListener('click', (e) => {
        if (e.target === productModal) {
            closeModalHandler();
        }
    });
    
    // Form Submit
    productForm.addEventListener('submit', handleFormSubmit);
    
    // Search Input
    searchInput.addEventListener('input', filterProducts);
    
    // Category Filter
    categoryFilter.addEventListener('change', filterProducts);
    
    // Sort Select
    sortSelect.addEventListener('change', filterProducts);
    
    // Alert OK Button
    alertOkBtn.addEventListener('click', closeSuccessAlert);
    
    // Click outside alert to close
    window.addEventListener('click', (e) => {
        if (e.target === successAlert) {
            closeSuccessAlert();
        }
        if (e.target === productDetailModal) {
            closeDetailModalHandler();
        }
        if (e.target === deleteConfirmModal) {
            closeDeleteConfirmModal();
        }
    });
    
    // Close Detail Modal
    closeDetailModal.addEventListener('click', closeDetailModalHandler);
    
    // Delete Confirmation Modal
    deleteCancelBtn.addEventListener('click', closeDeleteConfirmModal);
    deleteConfirmBtn.addEventListener('click', confirmDeleteProduct);
    
    // Update total stock display when stock inputs change
    const stockSInput = document.getElementById('stockS');
    const stockMInput = document.getElementById('stockM');
    const stockLInput = document.getElementById('stockL');
    const stockXLInput = document.getElementById('stockXL');
    
    stockSInput.addEventListener('input', () => {
        updateTotalStockDisplay();
        validateStock('stockS');
    });
    stockMInput.addEventListener('input', () => {
        updateTotalStockDisplay();
        validateStock('stockM');
    });
    stockLInput.addEventListener('input', () => {
        updateTotalStockDisplay();
        validateStock('stockL');
    });
    stockXLInput.addEventListener('input', () => {
        updateTotalStockDisplay();
        validateStock('stockXL');
    });
    
    // Real-time validation for other fields
    document.getElementById('productName').addEventListener('blur', validateName);
    document.getElementById('productName').addEventListener('input', function() {
        if (this.classList.contains('error')) {
            validateName();
        }
    });
    
    document.getElementById('productCategory').addEventListener('change', validateCategory);
    
    document.getElementById('productPrice').addEventListener('blur', validatePrice);
    document.getElementById('productPrice').addEventListener('input', function() {
        if (this.classList.contains('error')) {
            validatePrice();
        }
    });
}

// Render Products Table
function renderProducts(productsToRender = products) {
    productsTableBody.innerHTML = '';
    
    if (productsToRender.length === 0) {
        productsTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem; color: #999;">
                    Tidak ada produk yang ditemukan
                </td>
            </tr>
        `;
        return;
    }
    
    productsToRender.forEach((product, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${product.name}</td>
            <td><span class="badge">${product.category}</span></td>
            <td>Rp. ${formatNumber(product.price)}</td>
            <td>
                <div class="stock-display">
                    <div class="stock-total">${calculateTotalStock(product.stock)}</div>
                    <div class="stock-breakdown">S: ${product.stock.S || 0}, M: ${product.stock.M || 0}, L: ${product.stock.L || 0}, XL: ${product.stock.XL || 0}</div>
                </div>
            </td>
            <td><span class="badge">${product.status}</span></td>
            <td>
                <button class="btn-action btn-view" onclick="viewProduct(${product.id})" title="Lihat Detail">
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z"/>
                        <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"/>
                    </svg>
                </button>
                <button class="btn-action btn-edit" onclick="editProduct(${product.id})" title="Edit">
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0 .11.168l2 2a.5.5 0 0 0 .708 0l.179-.178a.499.499 0 0 1 .175.032z"/>
                    </svg>
                </button>
                <button class="btn-action btn-delete" onclick="deleteProduct(${product.id})" title="Hapus">
                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                        <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                    </svg>
                </button>
            </td>
        `;
        productsTableBody.appendChild(row);
    });
}

// Format Number with Thousand Separator
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Calculate Total Stock from size object
function calculateTotalStock(stock) {
    if (typeof stock === 'object' && stock !== null) {
        return (stock.S || 0) + (stock.M || 0) + (stock.L || 0) + (stock.XL || 0);
    }
    return stock || 0;
}

// Update Total Stock Display in Form
function updateTotalStockDisplay() {
    const stockS = parseInt(document.getElementById('stockS').value) || 0;
    const stockM = parseInt(document.getElementById('stockM').value) || 0;
    const stockL = parseInt(document.getElementById('stockL').value) || 0;
    const stockXL = parseInt(document.getElementById('stockXL').value) || 0;
    const total = stockS + stockM + stockL + stockXL;
    totalStockDisplay.textContent = total;
}

// Update Summary Cards
function updateSummary() {
    const total = products.length;
    const totalStok = products.reduce((sum, product) => {
        return sum + calculateTotalStock(product.stock);
    }, 0);
    const totalHarga = products.reduce((sum, product) => sum + product.price, 0);
    const rataHarga = total > 0 ? Math.round(totalHarga / total) : 0;
    
    totalProdukEl.textContent = total;
    totalStokEl.textContent = totalStok;
    rataHargaEl.textContent = `Rp. ${formatNumber(rataHarga)}`;
}

// Filter and Sort Products
function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const sortOption = sortSelect.value;
    
    let filtered = products.filter(product => {
        const matchSearch = product.name.toLowerCase().includes(searchTerm) ||
                          product.category.toLowerCase().includes(searchTerm) ||
                          product.price.toString().includes(searchTerm);
        
        const matchCategory = selectedCategory === 'all' || product.category === selectedCategory;
        
        return matchSearch && matchCategory;
    });
    
    // Sort Products
    filtered = sortProducts(filtered, sortOption);
    
    renderProducts(filtered);
}

// Sort Products Function
function sortProducts(productsArray, sortOption) {
    const sorted = [...productsArray];
    
    switch(sortOption) {
        case 'name-asc':
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            sorted.sort((a, b) => b.name.localeCompare(a.name));
            break;
        case 'price-asc':
            sorted.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            sorted.sort((a, b) => b.price - a.price);
            break;
        case 'stock-asc':
            sorted.sort((a, b) => calculateTotalStock(a.stock) - calculateTotalStock(b.stock));
            break;
        case 'stock-desc':
            sorted.sort((a, b) => calculateTotalStock(b.stock) - calculateTotalStock(a.stock));
            break;
        default:
            break;
    }
    
    return sorted;
}

// Open Add Product Modal
function openAddModal() {
    editingProductId = null;
    modalTitle.textContent = 'Tambah Produk Baru';
    productForm.reset();
    productForm.querySelector('input[name="productStatus"][value="Aktif"]').checked = true;
    // Reset stock inputs
    document.getElementById('stockS').value = 0;
    document.getElementById('stockM').value = 0;
    document.getElementById('stockL').value = 0;
    document.getElementById('stockXL').value = 0;
    updateTotalStockDisplay();
    clearAllErrors(); // Clear any previous errors
    productModal.classList.add('show');
}

// View Product Detail
function viewProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    const stock = product.stock || {};
    const totalStock = calculateTotalStock(stock);
    
    // Create detailed product view HTML
    productDetailBody.innerHTML = `
        <div class="detail-item">
            <div class="detail-label">Nama Produk</div>
            <div class="detail-value">
                <strong>${product.name}</strong>
            </div>
        </div>
        
        <div class="detail-item">
            <div class="detail-label">Kategori</div>
            <div class="detail-value">
                <span class="badge">${product.category}</span>
            </div>
        </div>
        
        <div class="detail-item">
            <div class="detail-label">Harga</div>
            <div class="detail-value detail-price">
                Rp. ${formatNumber(product.price)}
            </div>
        </div>
        
        <div class="detail-item">
            <div class="detail-label">Stok</div>
            <div class="detail-value">
                <div class="detail-stock-container">
                    <div class="detail-stock-total">${totalStock}</div>
                    <div class="detail-stock-breakdown">
                        <div class="detail-stock-item">
                            <div class="detail-stock-size">S</div>
                            <div class="detail-stock-quantity">${stock.S || 0}</div>
                        </div>
                        <div class="detail-stock-item">
                            <div class="detail-stock-size">M</div>
                            <div class="detail-stock-quantity">${stock.M || 0}</div>
                        </div>
                        <div class="detail-stock-item">
                            <div class="detail-stock-size">L</div>
                            <div class="detail-stock-quantity">${stock.L || 0}</div>
                        </div>
                        <div class="detail-stock-item">
                            <div class="detail-stock-size">XL</div>
                            <div class="detail-stock-quantity">${stock.XL || 0}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="detail-item">
            <div class="detail-label">Status</div>
            <div class="detail-value">
                <span class="detail-status-badge ${product.status === 'Aktif' ? 'active' : 'inactive'}">
                    ${product.status}
                </span>
            </div>
        </div>
    `;
    
    productDetailModal.classList.add('show');
}

// Close Detail Modal Handler
function closeDetailModalHandler() {
    productDetailModal.classList.remove('show');
}

// Edit Product
function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    editingProductId = id;
    modalTitle.textContent = 'Edit Produk';
    
    // Clear any previous errors
    clearAllErrors();
    
    // Fill form with product data
    document.getElementById('productName').value = product.name;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productPrice').value = product.price;
    
    // Fill stock per size
    const stock = product.stock || {};
    document.getElementById('stockS').value = stock.S || 0;
    document.getElementById('stockM').value = stock.M || 0;
    document.getElementById('stockL').value = stock.L || 0;
    document.getElementById('stockXL').value = stock.XL || 0;
    updateTotalStockDisplay();
    
    document.querySelector(`input[name="productStatus"][value="${product.status}"]`).checked = true;
    
    productModal.classList.add('show');
}

// Delete Product - Show Confirmation Modal
function deleteProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    deletingProductId = id;
    
    // Set modal content
    deleteConfirmTitle.textContent = 'Konfirmasi Hapus';
    deleteConfirmMessage.textContent = 'Apakah Anda yakin ingin menghapus produk ini?';
    
    // Show modal
    deleteConfirmModal.classList.add('show');
}

// Confirm Delete Product
function confirmDeleteProduct() {
    if (!deletingProductId) return;
    
    const index = products.findIndex(p => p.id === deletingProductId);
    if (index !== -1) {
        products.splice(index, 1);
        renderProducts();
        filterProducts(); // Re-apply filters
        updateSummary();
        showToast('Produk berhasil dihapus', 'success');
    }
    
    closeDeleteConfirmModal();
}

// Close Delete Confirmation Modal
function closeDeleteConfirmModal() {
    deleteConfirmModal.classList.remove('show');
    deletingProductId = null;
}

// Handle Form Submit
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Get form values
    const name = document.getElementById('productName').value.trim();
    const category = document.getElementById('productCategory').value;
    const price = parseInt(document.getElementById('productPrice').value);
    const stockS = parseInt(document.getElementById('stockS').value) || 0;
    const stockM = parseInt(document.getElementById('stockM').value) || 0;
    const stockL = parseInt(document.getElementById('stockL').value) || 0;
    const stockXL = parseInt(document.getElementById('stockXL').value) || 0;
    const stock = {
        S: stockS,
        M: stockM,
        L: stockL,
        XL: stockXL
    };
    const status = document.querySelector('input[name="productStatus"]:checked').value;
    
    // Validation
    if (!validateForm(name, category, price, stock)) {
        return;
    }
    
    if (editingProductId) {
        // Update existing product
        const index = products.findIndex(p => p.id === editingProductId);
        if (index !== -1) {
            products[index] = {
                ...products[index],
                name,
                category,
                price,
                stock,
                status
            };
            showSuccessAlert('Sukses!', 'Produk berhasil diperbarui.');
        }
    } else {
        // Add new product
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
        products.push({
            id: newId,
            name,
            category,
            price,
            stock,
            status
        });
        showSuccessAlert('Sukses!', 'Produk berhasil ditambahkan.');
    }
    
    closeModalHandler();
    renderProducts();
    filterProducts(); // Re-apply filters
    updateSummary();
}

// Form Validation Functions
function validateForm(name, category, price, stock) {
    let isValid = true;
    
    // Clear all previous errors
    clearAllErrors();
    
    // Validate Nama Produk
    if (!name || name.trim() === '') {
        showFieldError('productName', 'Nama produk harus diisi');
        isValid = false;
    } else if (name.length < 3) {
        showFieldError('productName', 'Nama produk minimal 3 karakter');
        isValid = false;
    } else if (name.length > 100) {
        showFieldError('productName', 'Nama produk maksimal 100 karakter');
        isValid = false;
    }
    
    // Validate Kategori
    if (!category || category === '') {
        showFieldError('productCategory', 'Kategori harus dipilih');
        isValid = false;
    }
    
    // Validate Harga
    if (isNaN(price) || price === '') {
        showFieldError('productPrice', 'Harga harus diisi');
        isValid = false;
    } else if (price < 0) {
        showFieldError('productPrice', 'Harga tidak boleh negatif');
        isValid = false;
    } else if (price < 1000) {
        showFieldError('productPrice', 'Harga minimal Rp. 1.000');
        isValid = false;
    } else if (price > 999999999) {
        showFieldError('productPrice', 'Harga maksimal Rp. 999.999.999');
        isValid = false;
    }
    
    // Validate Stock
    if (!stock || typeof stock !== 'object') {
        showFieldError('stockS', 'Data stok tidak valid');
        isValid = false;
    } else {
        const stockS = stock.S || 0;
        const stockM = stock.M || 0;
        const stockL = stock.L || 0;
        const stockXL = stock.XL || 0;
        
        // Validate individual stock values
        if (stockS < 0 || isNaN(stockS)) {
            showFieldError('stockS', 'Stok S harus berupa angka positif');
            isValid = false;
        }
        if (stockM < 0 || isNaN(stockM)) {
            showFieldError('stockM', 'Stok M harus berupa angka positif');
            isValid = false;
        }
        if (stockL < 0 || isNaN(stockL)) {
            showFieldError('stockL', 'Stok L harus berupa angka positif');
            isValid = false;
        }
        if (stockXL < 0 || isNaN(stockXL)) {
            showFieldError('stockXL', 'Stok XL harus berupa angka positif');
            isValid = false;
        }
        
        const totalStock = calculateTotalStock(stock);
        if (totalStock === 0) {
            showFieldError('stockS', 'Total stok minimal 1');
            isValid = false;
        } else if (totalStock > 10000) {
            showFieldError('stockS', 'Total stok maksimal 10.000');
            isValid = false;
        }
    }
    
    if (!isValid) {
        showToast('Mohon perbaiki kesalahan pada form', 'error');
    }
    
    return isValid;
}

// Show field error
function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    // Add error class to field
    field.classList.add('error');
    
    // Remove existing error message
    const existingError = field.parentElement.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Create and add error message
    const errorMsg = document.createElement('span');
    errorMsg.className = 'error-message';
    errorMsg.textContent = message;
    
    // Insert error message after the input
    field.parentElement.appendChild(errorMsg);
    
    // Focus on first error field
    if (!document.querySelector('.form-group .error')) {
        field.focus();
    }
}

// Clear field error
function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    field.classList.remove('error');
    const errorMsg = field.parentElement.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.remove();
    }
}

// Clear all errors
function clearAllErrors() {
    const errorFields = document.querySelectorAll('.form-group input.error, .form-group select.error');
    errorFields.forEach(field => {
        field.classList.remove('error');
    });
    
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(msg => msg.remove());
}

// Real-time validation functions
function validateName() {
    const name = document.getElementById('productName').value.trim();
    if (name === '') {
        clearFieldError('productName');
        return;
    }
    if (name.length < 3) {
        showFieldError('productName', 'Nama produk minimal 3 karakter');
    } else if (name.length > 100) {
        showFieldError('productName', 'Nama produk maksimal 100 karakter');
    } else {
        clearFieldError('productName');
    }
}

function validateCategory() {
    const category = document.getElementById('productCategory').value;
    if (category === '') {
        showFieldError('productCategory', 'Kategori harus dipilih');
    } else {
        clearFieldError('productCategory');
    }
}

function validatePrice() {
    const price = parseInt(document.getElementById('productPrice').value);
    if (isNaN(price) || price === '') {
        clearFieldError('productPrice');
        return;
    }
    if (price < 0) {
        showFieldError('productPrice', 'Harga tidak boleh negatif');
    } else if (price < 1000) {
        showFieldError('productPrice', 'Harga minimal Rp. 1.000');
    } else if (price > 999999999) {
        showFieldError('productPrice', 'Harga maksimal Rp. 999.999.999');
    } else {
        clearFieldError('productPrice');
    }
}

function validateStock(fieldId) {
    const value = parseInt(document.getElementById(fieldId).value) || 0;
    if (value < 0) {
        showFieldError(fieldId, `Stok ${fieldId.replace('stock', '')} tidak boleh negatif`);
    } else if (value > 10000) {
        showFieldError(fieldId, 'Stok per ukuran maksimal 10.000');
    } else {
        clearFieldError(fieldId);
        // Also clear total stock error if exists
        const totalStock = calculateTotalStock({
            S: parseInt(document.getElementById('stockS').value) || 0,
            M: parseInt(document.getElementById('stockM').value) || 0,
            L: parseInt(document.getElementById('stockL').value) || 0,
            XL: parseInt(document.getElementById('stockXL').value) || 0
        });
        if (totalStock > 0 && totalStock <= 10000) {
            clearFieldError('stockS');
        }
    }
}

// Close Modal Handler
function closeModalHandler() {
    productModal.classList.remove('show');
    editingProductId = null;
    productForm.reset();
    clearAllErrors(); // Clear errors when closing modal
}

// Show Toast Message
function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Show Success Alert Modal
function showSuccessAlert(title, message) {
    alertTitle.textContent = title;
    alertMessage.textContent = message;
    successAlert.classList.add('show');
}

// Close Success Alert
function closeSuccessAlert() {
    successAlert.classList.remove('show');
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

