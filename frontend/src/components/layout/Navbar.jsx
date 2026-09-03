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
C