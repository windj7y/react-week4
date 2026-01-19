function Pagination({ pagination, getProducts }) {
  const { total_pages, current_page, has_pre, has_next } = pagination;

  return (
    <nav className='mt-4' aria-label="Page navigation example">
      <ul className="pagination justify-content-end">
        <li className={`page-item ${has_pre ? '' : 'disabled'}`}>
          <a className="page-link" href="#" aria-label="Previous" onClick={has_pre ? () => {
            getProducts((current_page - 1));
          } : undefined}>
            <span aria-hidden="true">&laquo;</span>
          </a>
        </li>
        {
          [...Array(total_pages).keys().map((page) => (
            <li className="page-item" key={page}>
              <a className={`page-link ${current_page === (page + 1) ? 'active' : ''}`} href="#" onClick={() => {
                getProducts((page + 1));
              }}>{page + 1}</a>
            </li>
          ))]
        }
        <li className={`page-item ${has_next ? '' : 'disabled'}`}>
          <a className="page-link" href="#" aria-label="Next" onClick={has_next ? () => {
            getProducts((current_page + 1));
          } : undefined}>
            <span aria-hidden="true">&raquo;</span>
          </a>
        </li>
      </ul>
    </nav>
  )
}

export default Pagination