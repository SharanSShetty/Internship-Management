"use client"

import { useEffect, useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"

import { jwtDecode } from "jwt-decode"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faUserGraduate,
  faUserTie,
  faSignOutAlt,
  faClipboardList,
  faHome,
  faExclamationTriangle,
  faChartPie,
  faSpinner,
  faChartBar,
} from "@fortawesome/free-solid-svg-icons"

// For the charts, you'll need to install: npm install react-chartjs-2 chart.js
import { Doughnut, Bar } from "react-chartjs-2"
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title, CategoryScale, LinearScale, BarElement } from "chart.js"

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, Title, CategoryScale, LinearScale, BarElement)

export default function Home() {
  const navigate = useNavigate()
  const location = useLocation()
  const pathname = location.pathname

  const [email, setEmail] = useState("")
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  // Add new state for dashboard statistics
  const [dashboardStats, setDashboardStats] = useState({
    totalStudents: 0,
    totalFaculty: 0,
    totalRegistrations: 0,
  })

  // Add state for domain statistics
  const [domainStats, setDomainStats] = useState([])
  const [domainLoading, setDomainLoading] = useState(true)
  const [domainError, setDomainError] = useState("")

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (token) {
      try {
        const decoded = jwtDecode(token)
        setEmail(decoded.email)
        // Fetch dashboard stats and domain stats when component loads
        fetchDashboardStats()
        fetchDomainStats()
      } catch (err) {
        console.error("Invalid token")
        navigate("/login")
      }
    } else {
      navigate("/login")
    }
  }, [navigate])

  // Function to fetch dashboard statistics
  const fetchDashboardStats = async () => {
    try {
      setLoading(true)
      const response = await fetch("http://localhost:5000/api/dashboard/stats")

      if (!response.ok) {
        throw new Error("Failed to fetch dashboard statistics")
      }

      const data = await response.json()
      setDashboardStats(data)
      setError("")
    } catch (err) {
      console.error("Error fetching dashboard stats:", err)
      setError("Failed to load dashboard statistics")
    } finally {
      setLoading(false)
    }
  }

  // Function to fetch domain statistics
  const fetchDomainStats = async () => {
    try {
      setDomainLoading(true)
      const response = await fetch("http://localhost:5000/api/dashboard/domain-stats")

      if (!response.ok) {
        throw new Error("Failed to fetch domain statistics")
      }

      const data = await response.json()
      setDomainStats(data)
      setDomainError("")
    } catch (err) {
      console.error("Error fetching domain stats:", err)
      setDomainError("Failed to load domain statistics")
    } finally {
      setDomainLoading(false)
    }
  }

  const handleNavigate = (path) => {
    navigate(path)
  }

  const confirmLogout = () => {
    localStorage.removeItem("token")
    navigate("/login")
  }

  // Chart.js configuration for doughnut chart
  const chartData = {
    labels: ["Students", "Faculty"],
    datasets: [
      {
        label: "Registrations",
        data: [dashboardStats.totalStudents, dashboardStats.totalFaculty],
        backgroundColor: ["rgba(52, 152, 219, 0.8)", "rgba(231, 76, 60, 0.8)"],
        borderColor: ["rgba(52, 152, 219, 1)", "rgba(231, 76, 60, 1)"],
        borderWidth: 2,
        hoverBackgroundColor: ["rgba(52, 152, 219, 0.9)", "rgba(231, 76, 60, 0.9)"],
        hoverBorderWidth: 3,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          padding: 15,
          font: {
            size: 12,
            weight: "bold",
          },
          color: "#2c3e50",
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || ""
            const value = context.raw || 0
            const total = context.dataset.data.reduce((a, b) => a + b, 0)
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : "0"
            return `${label}: ${value} (${percentage}%)`
          },
        },
        backgroundColor: "rgba(0,0,0,0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#fff",
        borderWidth: 1,
      },
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000,
    },
  }

  // Function to generate dynamic colors for all domains
  const generateColors = (count) => {
    const baseColors = [
      "rgba(52, 152, 219, 0.8)",
      "rgba(46, 204, 113, 0.8)",
      "rgba(231, 76, 60, 0.8)",
      "rgba(241, 196, 15, 0.8)",
      "rgba(155, 89, 182, 0.8)",
      "rgba(230, 126, 34, 0.8)",
      "rgba(26, 188, 156, 0.8)",
      "rgba(52, 73, 94, 0.8)",
      "rgba(22, 160, 133, 0.8)",
      "rgba(243, 156, 18, 0.8)",
      "rgba(192, 57, 43, 0.8)",
      "rgba(142, 68, 173, 0.8)",
      "rgba(39, 174, 96, 0.8)",
      "rgba(211, 84, 0, 0.8)",
      "rgba(41, 128, 185, 0.8)",
    ]

    const colors = []
    for (let i = 0; i < count; i++) {
      if (i < baseColors.length) {
        colors.push(baseColors[i])
      } else {
        const hue = (i * 137.508) % 360
        colors.push(`hsla(${hue}, 70%, 60%, 0.8)`)
      }
    }
    return colors
  }

  const generateBorderColors = (backgroundColor) => {
    return backgroundColor.map((color) => color.replace("0.8)", "1)"))
  }

  const generateHoverColors = (backgroundColor) => {
    return backgroundColor.map((color) => color.replace("0.8)", "0.9)"))
  }

  // Bar Chart configuration for domains (ALL domains)
  const backgroundColors = generateColors(domainStats.length)
  const borderColors = generateBorderColors(backgroundColors)
  const hoverColors = generateHoverColors(backgroundColors)

  const domainBarData = {
    labels: domainStats.map((item) => item.domain || "Unknown"),
    datasets: [
      {
        label: "Number of Students",
        data: domainStats.map((item) => item.count),
        backgroundColor: backgroundColors,
        borderColor: borderColors,
        borderWidth: 2,
        hoverBackgroundColor: hoverColors,
        hoverBorderWidth: 3,
      },
    ],
  }

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(0,0,0,0.8)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#fff",
        borderWidth: 1,
        callbacks: {
          label: (context) => `Students: ${context.raw}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(0,0,0,0.1)",
        },
        ticks: {
          stepSize: 1,
          color: "#666",
          font: {
            size: 10,
          },
        },
        title: {
          display: true,
          text: "Students",
          color: "#666",
          font: {
            size: 10,
            weight: "bold",
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: "#666",
          maxRotation: 45,
          font: {
            size: 9,
          },
        },
        title: {
          display: true,
          text: "Domains",
          color: "#666",
          font: {
            size: 10,
            weight: "bold",
          },
        },
      },
    },
    animation: {
      duration: 1000,
      easing: "easeOutQuart",
    },
  }

  return (
    <div style={containerStyle}>
      <div style={sidebarStyle}>
        <div style={sidebarHeaderStyle}>
          <div style={logoContainerStyle}>
            <div style={logoIconStyle}>
              <img 
                src="/logo.png" 
                alt="MIT Logo" 
                style={logoImageStyle}
                onError={(e) => {
                  e.target.style.display = 'none'
                  e.target.nextSibling.style.display = 'flex'
                }}
              />
              <div style={{...logoFallbackStyle, display: 'none'}}>
                MIT
              </div>
            </div>
            <div>
              <h1 style={logoTitleStyle}>MIT</h1>
              <p style={logoSubtitleStyle}>Internship Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div style={navigationContainerStyle}>
          <nav style={navStyle}>
            {pathname !== "/home" && (
              <button onClick={() => handleNavigate("/home")} style={navButtonStyle}>
                <FontAwesomeIcon icon={faHome} style={navIconStyle} />
                Home
              </button>
            )}
            <button onClick={() => handleNavigate("/faculty-list")} style={navButtonStyle}>
              <FontAwesomeIcon icon={faUserTie} style={navIconStyle} />
              All Faculty
            </button>

            <button onClick={() => handleNavigate("/student-list")} style={navButtonStyle}>
              <FontAwesomeIcon icon={faUserGraduate} style={navIconStyle} />
              Students
            </button>

            <button onClick={() => handleNavigate("/assign")} style={navButtonStyle}>
              <FontAwesomeIcon icon={faClipboardList} style={navIconStyle} />
              Assign
            </button>
          </nav>

          <div style={logoutSectionStyle}>
            <button onClick={() => setShowLogoutModal(true)} style={logoutButtonStyle}>
              <FontAwesomeIcon icon={faSignOutAlt} style={navIconStyle} />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div style={mainContentStyle}>
        <div style={headerStyle}>
          <div style={headerContentStyle}>
            <h1 style={welcomeTitleStyle}>Welcome back, {email}!</h1>
            <p style={welcomeSubtitleStyle}>Monitor and manage your internship program from this dashboard.</p>
          </div>
        </div>

        <div style={contentStyle}>
          <div style={contentContainerStyle}>
            <div style={statsGridStyle}>
              <div style={statCardStyle}>
                <div style={statCardContentStyle}>
                  <div>
                    <p style={statLabelStyle}>Total Students</p>
                    <p style={{ ...statValueStyle, color: "#2563eb" }}>
                      {loading ? "..." : dashboardStats.totalStudents}
                    </p>
                  </div>
                  <div style={{ ...statIconContainerStyle, backgroundColor: "#dbeafe" }}>
                    <FontAwesomeIcon icon={faUserGraduate} style={{ ...statIconStyle, color: "#2563eb" }} />
                  </div>
                </div>
              </div>

              <div style={statCardStyle}>
                <div style={statCardContentStyle}>
                  <div>
                    <p style={statLabelStyle}>Total Faculty</p>
                    <p style={{ ...statValueStyle, color: "#dc2626" }}>
                      {loading ? "..." : dashboardStats.totalFaculty}
                    </p>
                  </div>
                  <div style={{ ...statIconContainerStyle, backgroundColor: "#fecaca" }}>
                    <FontAwesomeIcon icon={faUserTie} style={{ ...statIconStyle, color: "#dc2626" }} />
                  </div>
                </div>
              </div>

              <div style={statCardStyle}>
                <div style={statCardContentStyle}>
                  <div>
                    <p style={statLabelStyle}>Total Registrations</p>
                    <p style={{ ...statValueStyle, color: "#16a34a" }}>
                      {loading ? "..." : dashboardStats.totalRegistrations}
                    </p>
                  </div>
                  <div style={{ ...statIconContainerStyle, backgroundColor: "#bbf7d0" }}>
                    <FontAwesomeIcon icon={faChartPie} style={{ ...statIconStyle, color: "#16a34a" }} />
                  </div>
                </div>
              </div>
            </div>

            <div style={chartsGridStyle}>
              {/* Registration Overview Chart */}
              <div style={chartCardStyle}>
                <div style={chartHeaderStyle}>
                  <div style={{ ...chartIconContainerStyle, backgroundColor: "#dbeafe" }}>
                    <FontAwesomeIcon icon={faChartPie} style={{ color: "#2563eb" }} />
                  </div>
                  <h2 style={chartTitleStyle}>Registration Overview</h2>
                </div>

                {loading ? (
                  <div style={loadingContainerStyle}>
                    <FontAwesomeIcon icon={faSpinner} style={spinnerStyle} className="fa-spin" />
                    <p style={loadingTextStyle}>Loading statistics...</p>
                  </div>
                ) : error ? (
                  <div style={errorContainerStyle}>
                    <FontAwesomeIcon icon={faExclamationTriangle} style={errorIconStyle} />
                    <p style={errorTextStyle}>{error}</p>
                    <button onClick={fetchDashboardStats} style={retryButtonStyle}>
                      Retry
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={chartContainerStyle}>
                      <Doughnut data={chartData} options={chartOptions} />
                    </div>
                    <div style={chartSummaryStyle}>
                      <div style={summaryItemStyle}>
                        <p style={summaryLabelStyle}>Students</p>
                        <p style={{ ...summaryValueStyle, color: "#2563eb" }}>{dashboardStats.totalStudents}</p>
                      </div>
                      <div style={summaryItemStyle}>
                        <p style={summaryLabelStyle}>Faculty</p>
                        <p style={{ ...summaryValueStyle, color: "#dc2626" }}>{dashboardStats.totalFaculty}</p>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Domain Popularity Chart */}
              <div style={chartCardStyle}>
                <div style={chartHeaderStyle}>
                  <div style={{ ...chartIconContainerStyle, backgroundColor: "#bbf7d0" }}>
                    <FontAwesomeIcon icon={faChartBar} style={{ color: "#16a34a" }} />
                  </div>
                  <h2 style={chartTitleStyle}>Domain Preferences ({domainStats.length})</h2>
                </div>

                {domainLoading ? (
                  <div style={loadingContainerStyle}>
                    <FontAwesomeIcon
                      icon={faSpinner}
                      style={{ ...spinnerStyle, color: "#16a34a" }}
                      className="fa-spin"
                    />
                    <p style={loadingTextStyle}>Loading domain data...</p>
                  </div>
                ) : domainError ? (
                  <div style={errorContainerStyle}>
                    <FontAwesomeIcon icon={faExclamationTriangle} style={errorIconStyle} />
                    <p style={errorTextStyle}>{domainError}</p>
                    <button onClick={fetchDomainStats} style={{ ...retryButtonStyle, backgroundColor: "#16a34a" }}>
                      Retry
                    </button>
                  </div>
                ) : domainStats.length === 0 ? (
                  <div style={errorContainerStyle}>
                    <FontAwesomeIcon icon={faExclamationTriangle} style={{ ...errorIconStyle, color: "#f59e0b" }} />
                    <p style={loadingTextStyle}>No domain data available</p>
                  </div>
                ) : (
                  <>
                    <div style={chartContainerStyle}>
                      <Bar data={domainBarData} options={barChartOptions} />
                    </div>
                    <div style={domainSummaryStyle}>
                      <div style={domainSummaryItemStyle}>
                        <span style={domainSummaryLabelStyle}>Most Popular:</span>{" "}
                        {domainStats.length > 0 ? domainStats[0].domain : "N/A"}
                      </div>
                      <div style={domainSummaryItemStyle}>
                        <span style={domainSummaryLabelStyle}>Total Domains:</span> {domainStats.length}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div style={modalOverlayStyle}>
          <div style={modalBoxStyle}>
            <FontAwesomeIcon icon={faExclamationTriangle} style={modalIconStyle} />
            <h3 style={modalTitleStyle}>Confirm Logout</h3>
            <p style={modalTextStyle}>Are you sure you want to logout?</p>
            <div style={modalButtonsStyle}>
              <button onClick={() => setShowLogoutModal(false)} style={cancelButtonStyle}>
                Cancel
              </button>
              <button onClick={confirmLogout} style={confirmButtonStyle}>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Professional CSS Styles
const containerStyle = {
  display: "flex",
  minHeight: "100vh",
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  backgroundColor: "#f8fafc",
}

const sidebarStyle = {
  width: "280px",
  backgroundColor: "#1e293b",
  color: "#f1f5f9",
  display: "flex",
  flexDirection: "column",
  boxShadow: "4px 0 24px rgba(0, 0, 0, 0.12)",
  position: "relative",
  zIndex: 10,
}

const sidebarHeaderStyle = {
  padding: "32px 24px",
  borderBottom: "1px solid #334155",
}

const logoContainerStyle = {
  display: "flex",
  alignItems: "center",
  gap: "16px",
}

const logoIconStyle = {
  width: "60px",
  height: "60px",
  backgroundColor: "transparent",
  borderRadius: "12px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "none",
  position: "relative",
}

const logoImageStyle = {
  width: "52px",
  height: "52px",
  objectFit: "contain",
  borderRadius: "4px",
}

const logoFallbackStyle = {
  fontSize: "14px",
  fontWeight: "700",
  color: "#ffffff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "100%",
  height: "100%",
}

const logoTitleStyle = {
  fontSize: "24px",
  fontWeight: "700",
  margin: "0",
  color: "#f1f5f9",
  letterSpacing: "-0.025em",
}

const logoSubtitleStyle = {
  fontSize: "14px",
  color: "#94a3b8",
  margin: "4px 0 0 0",
  fontWeight: "500",
}

const navigationContainerStyle = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  padding: "0 24px",
}

const dashboardHeaderStyle = {
  marginBottom: "24px",
}

const dashboardTitleStyle = {
  fontSize: "18px",
  fontWeight: "600",
  color: "#e2e8f0",
  margin: "0",
  display: "flex",
  alignItems: "center",
}

const navStyle = {
  flex: 1,
}

const navButtonStyle = {
  display: "flex",
  alignItems: "center",
  width: "100%",
  padding: "12px 16px",
  marginBottom: "8px",
  backgroundColor: "transparent",
  color: "#cbd5e1",
  border: "none",
  borderRadius: "8px",
  fontSize: "14px",
  cursor: "pointer",
  transition: "all 0.2s ease",
  fontWeight: "500",
  textAlign: "left",
}

const navIconStyle = {
  marginRight: "12px",
  fontSize: "16px",
}

const logoutSectionStyle = {
  paddingTop: "24px",
  borderTop: "1px solid #334155",
  marginTop: "auto",
  paddingBottom: "24px",
}

const logoutButtonStyle = {
  display: "flex",
  alignItems: "center",
  width: "100%",
  padding: "12px 16px",
  backgroundColor: "#dc2626",
  color: "#ffffff",
  border: "none",
  borderRadius: "8px",
  fontSize: "14px",
  cursor: "pointer",
  transition: "all 0.2s ease",
  fontWeight: "500",
}

const mainContentStyle = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
}

const headerStyle = {
  backgroundColor: "#ffffff",
  borderBottom: "1px solid #e2e8f0",
  padding: "24px 32px",
  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
}

const headerContentStyle = {
  maxWidth: "1200px",
  margin: "0 auto",
}

const welcomeTitleStyle = {
  fontSize: "28px",
  fontWeight: "700",
  color: "#1e293b",
  margin: "0 0 8px 0",
  letterSpacing: "-0.025em",
}

const welcomeSubtitleStyle = {
  fontSize: "16px",
  color: "#64748b",
  margin: "0",
  fontWeight: "400",
}

const contentStyle = {
  flex: 1,
  overflow: "auto",
  padding: "32px",
}

const contentContainerStyle = {
  maxWidth: "1200px",
  margin: "0 auto",
}

const statsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "24px",
  marginBottom: "32px",
}

const statCardStyle = {
  backgroundColor: "#ffffff",
  padding: "24px",
  borderRadius: "12px",
  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
  border: "1px solid #e2e8f0",
  transition: "all 0.2s ease",
}

const statCardContentStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
}

const statLabelStyle = {
  fontSize: "14px",
  color: "#64748b",
  margin: "0 0 8px 0",
  fontWeight: "500",
}

const statValueStyle = {
  fontSize: "32px",
  fontWeight: "700",
  margin: "0",
  letterSpacing: "-0.025em",
}

const statIconContainerStyle = {
  width: "48px",
  height: "48px",
  borderRadius: "12px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}

const statIconStyle = {
  fontSize: "20px",
}

const chartsGridStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "24px",
}

const chartCardStyle = {
  backgroundColor: "#ffffff",
  padding: "24px",
  borderRadius: "12px",
  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
  border: "1px solid #e2e8f0",
}

const chartHeaderStyle = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  marginBottom: "24px",
}

const chartIconContainerStyle = {
  width: "40px",
  height: "40px",
  borderRadius: "8px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}

const chartTitleStyle = {
  fontSize: "18px",
  fontWeight: "600",
  color: "#1e293b",
  margin: "0",
}

const chartContainerStyle = {
  height: "300px",
  position: "relative",
  marginBottom: "16px",
}

const loadingContainerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  height: "300px",
  gap: "12px",
}

const spinnerStyle = {
  fontSize: "24px",
  color: "#3b82f6",
}

const loadingTextStyle = {
  fontSize: "14px",
  color: "#64748b",
  margin: "0",
}

const errorContainerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  height: "300px",
  gap: "12px",
}

const errorIconStyle = {
  fontSize: "24px",
  color: "#dc2626",
}

const errorTextStyle = {
  fontSize: "14px",
  color: "#dc2626",
  margin: "0",
  textAlign: "center",
}

const retryButtonStyle = {
  padding: "8px 16px",
  backgroundColor: "#3b82f6",
  color: "#ffffff",
  border: "none",
  borderRadius: "6px",
  fontSize: "12px",
  cursor: "pointer",
  fontWeight: "500",
}

const chartSummaryStyle = {
  display: "flex",
  justifyContent: "space-around",
  padding: "16px",
  backgroundColor: "#f8fafc",
  borderRadius: "8px",
  gap: "16px",
}

const summaryItemStyle = {
  textAlign: "center",
  flex: 1,
}

const summaryLabelStyle = {
  fontSize: "12px",
  color: "#64748b",
  margin: "0 0 4px 0",
  fontWeight: "500",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
}

const summaryValueStyle = {
  fontSize: "20px",
  fontWeight: "700",
  margin: "0",
}

const domainSummaryStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "12px 16px",
  backgroundColor: "#f8fafc",
  borderRadius: "8px",
  flexWrap: "wrap",
  gap: "8px",
}

const domainSummaryItemStyle = {
  fontSize: "12px",
  color: "#64748b",
}

const domainSummaryLabelStyle = {
  fontWeight: "600",
  color: "#374151",
}

const modalOverlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
}

const modalBoxStyle = {
  backgroundColor: "#ffffff",
  padding: "32px",
  borderRadius: "12px",
  width: "400px",
  maxWidth: "90vw",
  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
  textAlign: "center",
}

const modalIconStyle = {
  fontSize: "48px",
  color: "#f59e0b",
  marginBottom: "16px",
}

const modalTitleStyle = {
  fontSize: "20px",
  fontWeight: "600",
  color: "#1e293b",
  margin: "0 0 8px 0",
}

const modalTextStyle = {
  fontSize: "14px",
  color: "#64748b",
  margin: "0 0 24px 0",
}

const modalButtonsStyle = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "12px",
}

const cancelButtonStyle = {
  padding: "10px 20px",
  backgroundColor: "#f1f5f9",
  color: "#475569",
  border: "1px solid #e2e8f0",
  borderRadius: "6px",
  fontSize: "14px",
  cursor: "pointer",
  fontWeight: "500",
  transition: "all 0.2s ease",
}

const confirmButtonStyle = {
  padding: "10px 20px",
  backgroundColor: "#dc2626",
  color: "#ffffff",
  border: "none",
  borderRadius: "6px",
  fontSize: "14px",
  cursor: "pointer",
  fontWeight: "500",
  transition: "all 0.2s ease",
}