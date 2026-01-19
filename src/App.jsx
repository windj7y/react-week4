import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Modal } from 'bootstrap';

import Pagination from './components/Pagination';
import ProductModal from './components/ProductModal';

const apiBase = 'https://ec-course-api.hexschool.io/v2';
const apiPath = 'wind-api';

function App() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [isAuth, setIsAuth] = useState(false);
  const [products, setProducts] = useState([]);
  const [tempProduct, setTempProduct] = useState({
    id: '',
    title: '',
    category: '',
    origin_price: '',
    price: '',
    unit: '',
    description: '',
    content: '',
    is_enabled: '',
    imageUrl: '',
    imagesUrl: []
  });

  const [type, setType] = useState('');
  const [pagination, setPagination] = useState({});

  const productModalRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    productModalRef.current = new Modal(productModalRef.current, {
      keyboard: false,
    });

    const token = document.cookie.replace(
      /(?:(?:^|.*;\s*)hexToken\s*=\s*([^;]*).*$)|^.*$/,
      "$1"
    );

    if (token) {
      axios.defaults.headers.common.Authorization = token;
      checkLogin();
    }
  }, []);

  const openModal = (product, type) => {
    setTempProduct({
      id: product.id || '',
      title: product.title || '',
      category: product.category || '',
      origin_price: product.origin_price || '',
      price: product.price || '',
      unit: product.unit || '',
      description: product.description || '',
      content: product.content || '',
      is_enabled: product.is_enabled || '',
      imageUrl: product.imageUrl || '',
      imagesUrl: product.imagesUrl || []
    });
    setType(type);
    productModalRef.current.show();
  };

  const closeModal = () => {
    productModalRef.current.hide();
  }

  const login = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${apiBase}/admin/signin`, formData);
      const { expired, token } = res.data;
      document.cookie = `hexToken=${token}; expires=${new Date(expired)};`;
      axios.defaults.headers.common['Authorization'] = token;
      setIsAuth(true);
      getProducts();
    } catch (error) {
      alert(error.response.data.message);
    }
  }

  const checkLogin = async () => {
    try {
      await axios.post(`${apiBase}/api/user/check`);
      setIsAuth(true);
      getProducts();
    } catch (error) {
      console.log(error.response.data.message);
    }
  };

  const getProducts = async (page = 1) => {
    try {
      const res = await axios.get(`${apiBase}/api/${apiPath}/admin/products?page=${page}`);
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch (error) {
      console.log(`取得產品失敗：${error.response.data.message}`);
    }
  }

  const updateProduct = async (id) => {
    // 新增產品
    let url = `${apiBase}/api/${apiPath}/admin/product`;
    let method = 'post';
    let text = '新增';

    // 編輯產品
    if (id) {
      url = `${apiBase}/api/${apiPath}/admin/product/${id}`;
      method = 'put';
      text = '編輯';
    }

    const product = {
      data: {
        ...tempProduct,
        origin_price: Number(tempProduct.origin_price),
        price: Number(tempProduct.price),
        is_enabled: tempProduct.is_enabled ? 1 : 0
      }
    }

    try {
      await axios[method](url, product);
      closeModal();
      getProducts();
    } catch (error) {
      alert(`${text}失敗：${error.response.data.message}`);
    }
  }

  const removeProduct = async (id) => {
    try {
      await axios.delete(`${apiBase}/api/${apiPath}/admin/product/${id}`);
      closeModal();
      getProducts();
    } catch (error) {
      console.log(`刪除失敗：${error.response.data.message}`);
    }
  }

  const uploadFile = async () => {
    const file = fileRef.current.files[0];
    const formData = new FormData();
    formData.append('file-to-upload', file);

    try {
      const res = await axios.post(`${apiBase}/api/${apiPath}/admin/upload`, formData);
      const imageUrl = res.data.imageUrl;
      setTempProduct({
        ...tempProduct,
        imageUrl
      });
      fileRef.current.value = '';
    } catch (error) {
      alert(`上傳檔案失敗：${error.response.data.message}`);
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleModalInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTempProduct({
      ...tempProduct,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const handleImageChange = (e, index) => {
    const { value } = e.target;
    const newImages = [...tempProduct.imagesUrl];
    newImages[index] = value;
    setTempProduct({
      ...tempProduct,
      imagesUrl: newImages
    })
  }

  const handleAddImage = () => {
    setTempProduct(() => ({
      ...tempProduct,
      imagesUrl: [...tempProduct.imagesUrl, '']
    }));
  }

  const handleRemoveImage = () => {
    const newImages = [...tempProduct.imagesUrl];
    newImages.pop();
    setTempProduct(() => ({
      ...tempProduct,
      imagesUrl: newImages
    }));
  }

  return (
    <>
      {isAuth ? (
        <div>
          <div className="container">
            <div className="text-end mt-4">
              <button className="btn btn-primary" onClick={() => {
                openModal({}, 'add');
              }}>建立新的產品</button>
            </div>
            <table className="table mt-4">
              <thead>
                <tr>
                  <th width="120">分類</th>
                  <th>產品名稱</th>
                  <th width="120">原價</th>
                  <th width="120">售價</th>
                  <th width="100">是否啟用</th>
                  <th width="120">編輯</th>
                </tr>
              </thead>
              <tbody>
                {products && products.length > 0 ? (
                  products.map((product) => (
                  <tr key={ product.id }>
                    <td>{ product.category }</td>
                    <td>{ product.title }</td>
                    <td className="text-end">{ product.origin_price }</td>
                    <td className="text-end">{ product.price }</td>
                    <td>{ product.is_enabled ? <span className="text-success">啟用</span> : <span>未啟用</span> }
                    </td>
                    <td>
                      <div className="btn-group">
                        <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => {
                          openModal(product, 'edit');
                        }}>
                          編輯
                        </button>
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => {
                          openModal(product, 'remove');
                        }}>
                          刪除
                        </button>
                      </div>
                    </td>
                  </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5">尚無產品資料</td>
                  </tr>
                )}
              </tbody>
            </table>
            <Pagination pagination={pagination} getProducts={getProducts} />
          </div>
        </div>
      ) : (
        <div className="container login">
          <div className="row justify-content-center">
            <h1 className="h3 mb-3 font-weight-normal">請先登入</h1>
            <div className="col-8">
              <form id="form" className="form-signin" onSubmit={login}>
                <div className="form-floating mb-3">
                  <input
                    type="email"
                    className="form-control"
                    name="username"
                    id="username"
                    placeholder="name@example.com"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                    autoFocus
                    />
                  <label htmlFor="username">Email address</label>
                </div>
                <div className="form-floating">
                  <input
                    type="password"
                    className="form-control"
                    name="password"
                    id="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    />
                  <label htmlFor="password">Password</label>
                </div>
                <button
                  className="btn btn-lg btn-primary w-100 mt-3"
                  type="submit"
                  >
                  登入
                </button>
              </form>
            </div>
          </div>
          <p className="mt-5 mb-3 text-muted">&copy; 2026~∞ - 六角學院</p>
        </div>
      )}
      <ProductModal productModalRef={productModalRef} tempProduct={tempProduct} type={type} fileRef={fileRef} uploadFile={uploadFile} handleModalInputChange={handleModalInputChange} handleImageChange={handleImageChange} handleAddImage={handleAddImage} handleRemoveImage={handleRemoveImage} updateProduct={updateProduct} removeProduct={removeProduct} />
    </>
  );
}

export default App
