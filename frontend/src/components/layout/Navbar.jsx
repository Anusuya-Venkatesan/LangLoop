// import React from "react";
// import { useNavigate } from "react-router-dom";
// import { useSelector, useDispatch } from "react-redux";

// function Navbar() {
//   const navigate = useNavigate();
//   const dispatch = useDispatch();

//   const user = useSelector(
//     (state) => state.auth?.user
//   );

//   const handleLogout = () => {
//     localStorage.removeItem("langloop_token");
//     localStorage.removeItem("langloop_role");

//     dispatch({
//       type: "auth/logout",
//     });

//     navigate("/login");
//   };

//   return (
//     <nav>
//       <div>
//         <h2>LangLoop</h2>
//       </div>

//       <div>
//         {user ? (
//           <>
//             <span>
//               {user.username || ""}
//             </span>

//             <button
//               type="button"
//               onClick={handleLogout}
//             >
//               Logout
//             </button>
//           </>
//         ) : (
//           <>
//             <button
//               type="button"
//               onClick={() => navigate("/login")}
//             >
//               Login
//             </button>

//             <button
//               type="button"
//               onClick={() =>
//                 navigate("/register")
//               }
//             >
//               Register
//             </button>
//           </>
//         )}
//       </div>
//     </nav>
//   );
// }

// export default Navbar;

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth?.user);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    /*
     * Only dispatch logout if your auth slice provides it.
     * Navigation/localStorage handling keeps the navbar functional.
     */
    try {
      dispatch({ type: "auth/logout" });
    } catch (error) {
      // Ignore if the reducer does not define logout.
    }

    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        LangLoop
      </Link>

      <div className="navbar-links">
        {user ? (
          <>
            <Link to="/dashboard">
              Dashboard
            </Link>

            <Link to="/decks">
              Decks
            </Link>

            <Link to="/study/1">
              Study
            </Link>

            <span className="navbar-user">
              Hi, {user.username || user.name || "User"}
            </span>

            <button
              type="button"
              className="navbar-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">
              Login
            </Link>

            <Link to="/register">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;