// AssignedStudents.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import styled, { keyframes } from 'styled-components';
import {
  FaUserGraduate, FaEnvelope, FaUniversity,
  FaBookOpen, FaFilePdf, FaSpinner, FaStar,
  FaCalendarAlt, FaIdCard, FaUsers, FaChartLine
} from 'react-icons/fa';
import FacultyLayout from './components/FacultyLayout';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const slideIn = keyframes`
  from { opacity: 0; transform: translateX(-30px); }
  to { opacity: 1; transform: translateX(0); }
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

const Container = styled.div`
  min-height: 100vh;
  background: #ffffff;
  padding: 20px 0;
  font-family: 'Inter', 'Segoe UI', sans-serif;

  @media (min-width: 768px) {
    padding: 40px 20px;
  }
`;

const Wrapper = styled.div`
  max-width: 1200px;
  margin: auto;
  background: #ffffff;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.03);
  border: 1px solid #f0f0f0;
  animation: ${fadeIn} 0.8s ease-out;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #3b82f6, #1e40af, #6366f1);
    border-radius: 16px 16px 0 0;
  }

  @media (min-width: 768px) {
    padding: 40px;
    border-radius: 20px;
    
    &::before {
      height: 4px;
      border-radius: 20px 20px 0 0;
    }
  }

  @media (min-width: 1024px) {
    padding: 50px;
    border-radius: 24px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08), 0 8px 16px rgba(0, 0, 0, 0.04);
    
    &::before {
      border-radius: 24px 24px 0 0;
    }
  }
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 32px;
  animation: ${fadeIn} 1s ease-out;

  @media (min-width: 768px) {
    margin-bottom: 40px;
  }

  @media (min-width: 1024px) {
    margin-bottom: 50px;
  }
`;

const Title = styled.h1`
  font-size: 1.75rem;
  color: #1f2937;
  margin-bottom: 12px;
  font-weight: 800;
  letter-spacing: -0.02em;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  line-height: 1.2;

  @media (min-width: 768px) {
    font-size: 2.5rem;
    gap: 16px;
    flex-wrap: nowrap;
    margin-bottom: 16px;
  }

  @media (min-width: 1024px) {
    font-size: 3rem;
  }
`;

const TitleIcon = styled(FaUsers)`
  color: #3b82f6;
  font-size: 1.5rem;

  @media (min-width: 768px) {
    font-size: 2rem;
  }

  @media (min-width: 1024px) {
    font-size: 2.5rem;
  }
`;

const Subtitle = styled.p`
  font-size: 0.9rem;
  color: #6b7280;
  margin: 0;
  font-weight: 500;
  padding: 0 16px;
  line-height: 1.5;

  @media (min-width: 768px) {
    font-size: 1.1rem;
    padding: 0;
  }

  @media (min-width: 1024px) {
    font-size: 1.2rem;
  }
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 32px;
  animation: ${slideIn} 0.8s ease-out;

  @media (min-width: 640px) {
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  @media (min-width: 1024px) {
    gap: 20px;
    margin-bottom: 40px;
  }
`;

const StatCard = styled.div`
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;

  @media (min-width: 768px) {
    padding: 20px;
    border-radius: 14px;
  }

  @media (min-width: 1024px) {
    padding: 24px;
    border-radius: 16px;
    
    &:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 24px rgba(59, 130, 246, 0.12);
      border-color: #cbd5e1;
    }
  }
`;

const StatNumber = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e40af;
  margin-bottom: 6px;

  @media (min-width: 768px) {
    font-size: 1.8rem;
    margin-bottom: 8px;
  }

  @media (min-width: 1024px) {
    font-size: 2.2rem;
  }
`;

const StatLabel = styled.div`
  font-size: 0.7rem;
  color: #64748b;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;

  @media (min-width: 768px) {
    font-size: 0.8rem;
  }

  @media (min-width: 1024px) {
    font-size: 0.9rem;
  }
`;

const Loading = styled.div`
  text-align: center;
  font-size: 1.1rem;
  color: #3b82f6;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 40px 20px;
  flex-direction: column;

  @media (min-width: 768px) {
    font-size: 1.2rem;
    flex-direction: row;
    gap: 12px;
    padding: 50px 0;
  }

  @media (min-width: 1024px) {
    font-size: 1.3rem;
    padding: 60px 0;
  }
`;

const Spinner = styled(FaSpinner)`
  animation: ${spin} 1s linear infinite;
  font-size: 1.3rem;

  @media (min-width: 768px) {
    font-size: 1.4rem;
  }

  @media (min-width: 1024px) {
    font-size: 1.5rem;
  }
`;

const NoStudents = styled.div`
  text-align: center;
  color: #64748b;
  font-size: 1rem;
  margin-top: 40px;
  padding: 32px 20px;
  background: #f8fafc;
  border-radius: 12px;
  border: 2px dashed #cbd5e1;

  @media (min-width: 768px) {
    font-size: 1.1rem;
    padding: 36px;
    margin-top: 50px;
    border-radius: 14px;
  }

  @media (min-width: 1024px) {
    font-size: 1.2rem;
    padding: 40px;
    margin-top: 60px;
    border-radius: 16px;
  }
`;

const NoStudentsIcon = styled(FaUserGraduate)`
  font-size: 2.5rem;
  color: #cbd5e1;
  margin-bottom: 12px;

  @media (min-width: 768px) {
    font-size: 2.8rem;
    margin-bottom: 14px;
  }

  @media (min-width: 1024px) {
    font-size: 3rem;
    margin-bottom: 16px;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  animation: ${fadeIn} 0.6s ease-out;

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }

  @media (min-width: 1024px) {
    gap: 30px;
  }

  @media (min-width: 1200px) {
    grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
  }
`;

const Card = styled.div`
  background: #ffffff;
  border: 2px solid #f1f5f9;
  padding: 20px;
  border-radius: 16px;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  animation: ${fadeIn} 0.5s ease-out;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #10b981, #059669);
    transform: scaleX(0);
    transition: transform 0.3s ease;
  }

  @media (min-width: 768px) {
    padding: 24px;
    border-radius: 18px;
    
    &::before {
      height: 3.5px;
    }
  }

  @media (min-width: 1024px) {
    padding: 32px;
    border-radius: 20px;
    
    &::before {
      height: 4px;
    }

    &:hover {
      transform: translateY(-8px) scale(1.02);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.08);
      border-color: #e2e8f0;
      
      &::before {
        transform: scaleX(1);
      }
    }
  }
`;

const StudentHeader = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f1f5f9;

  @media (min-width: 768px) {
    margin-bottom: 22px;
    padding-bottom: 18px;
  }

  @media (min-width: 1024px) {
    margin-bottom: 24px;
    padding-bottom: 20px;
  }
`;

const StudentAvatar = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #1e40af);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.4rem;
  font-weight: 700;
  margin-right: 12px;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
  flex-shrink: 0;

  @media (min-width: 768px) {
    width: 56px;
    height: 56px;
    font-size: 1.6rem;
    margin-right: 14px;
  }

  @media (min-width: 1024px) {
    width: 60px;
    height: 60px;
    font-size: 1.8rem;
    margin-right: 16px;
  }
`;

const StudentInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const Name = styled.div`
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 4px;
  color: #1f2937;
  line-height: 1.3;
  word-break: break-word;

  @media (min-width: 768px) {
    font-size: 1.2rem;
    margin-bottom: 5px;
  }

  @media (min-width: 1024px) {
    font-size: 1.4rem;
    margin-bottom: 6px;
  }
`;

const StudentId = styled.div`
  font-size: 0.8rem;
  color: #64748b;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 5px;

  @media (min-width: 768px) {
    font-size: 0.85rem;
    gap: 6px;
  }

  @media (min-width: 1024px) {
    font-size: 0.9rem;
    gap: 6px;
  }
`;

const DetailGrid = styled.div`
  display: grid;
  gap: 12px;
  margin-bottom: 20px;

  @media (min-width: 768px) {
    gap: 14px;
    margin-bottom: 22px;
  }

  @media (min-width: 1024px) {
    gap: 16px;
    margin-bottom: 24px;
  }
`;

const Detail = styled.div`
  font-size: 0.9rem;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: #f8fafc;
  border-radius: 10px;
  transition: all 0.2s ease;
  word-break: break-word;

  @media (min-width: 768px) {
    font-size: 0.95rem;
    gap: 11px;
    padding: 11px 14px;
    border-radius: 11px;
  }

  @media (min-width: 1024px) {
    font-size: 1rem;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 12px;
    
    &:hover {
      background: #f1f5f9;
      transform: translateX(4px);
    }
  }
`;

const DetailIcon = styled.div`
  color: #3b82f6;
  font-size: 1rem;
  min-width: 18px;
  flex-shrink: 0;

  @media (min-width: 768px) {
    font-size: 1.05rem;
    min-width: 19px;
  }

  @media (min-width: 1024px) {
    font-size: 1.1rem;
    min-width: 20px;
  }
`;

const DetailText = styled.span`
  font-weight: 500;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const CGPAContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  border-radius: 10px;
  margin-bottom: 16px;
  border: 1px solid #f59e0b;

  @media (min-width: 768px) {
    gap: 11px;
    padding: 14px 15px;
    border-radius: 11px;
    margin-bottom: 18px;
  }

  @media (min-width: 1024px) {
    gap: 12px;
    padding: 16px;
    border-radius: 12px;
    margin-bottom: 20px;
  }
`;

const CGPAIcon = styled(FaStar)`
  color: #f59e0b;
  font-size: 1.1rem;
  flex-shrink: 0;

  @media (min-width: 768px) {
    font-size: 1.15rem;
  }

  @media (min-width: 1024px) {
    font-size: 1.2rem;
  }
`;

const CGPAText = styled.span`
  font-weight: 700;
  color: #92400e;
  font-size: 0.95rem;

  @media (min-width: 768px) {
    font-size: 1rem;
  }

  @media (min-width: 1024px) {
    font-size: 1.1rem;
  }
`;

const CGPAValue = styled.span`
  font-size: 1.1rem;
  font-weight: 800;
  color: #92400e;
  margin-left: auto;
  flex-shrink: 0;

  @media (min-width: 768px) {
    font-size: 1.2rem;
  }

  @media (min-width: 1024px) {
    font-size: 1.3rem;
  }
`;

const ResumeLink = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  font-size: 0.9rem;
  color: white;
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  text-decoration: none;
  font-weight: 600;
  border-radius: 10px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
  width: 100%;
  min-height: 44px;

  @media (min-width: 768px) {
    font-size: 0.95rem;
    gap: 9px;
    padding: 13px 22px;
    border-radius: 11px;
  }

  @media (min-width: 1024px) {
    font-size: 1rem;
    gap: 10px;
    padding: 14px 24px;
    border-radius: 12px;
    
    &:hover {
      background: linear-gradient(135deg, #b91c1c, #991b1b);
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(220, 38, 38, 0.4);
      animation: ${pulse} 0.6s ease-in-out;
    }
  }
`;

const ResumeIcon = styled(FaFilePdf)`
  font-size: 1.1rem;

  @media (min-width: 768px) {
    font-size: 1.15rem;
  }

  @media (min-width: 1024px) {
    font-size: 1.2rem;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 16px;

  @media (min-width: 768px) {
    gap: 11px;
    margin-top: 18px;
  }

  @media (min-width: 1024px) {
    gap: 12px;
    margin-top: 20px;
  }
`;

const ActionButton = styled.button`
  flex: 1;
  padding: 10px 14px;
  border: 2px solid #e2e8f0;
  background: #ffffff;
  color: #64748b;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;

  @media (min-width: 768px) {
    padding: 11px 15px;
    border-radius: 9px;
    font-size: 0.85rem;
    gap: 7px;
    min-height: 42px;
  }

  @media (min-width: 1024px) {
    padding: 12px 16px;
    border-radius: 10px;
    font-size: 0.9rem;
    gap: 8px;
    min-height: 44px;
    
    &:hover {
      border-color: #3b82f6;
      color: #3b82f6;
      background: #f8fafc;
      transform: translateY(-1px);
    }
  }

  &:active {
    transform: scale(0.98);
  }
`;

const PageContainer = styled.div`
  max-width: 1200px;
  margin: auto;
  padding: 0;
`;

const LoadingContainer = styled.div`
  text-align: center;
  font-size: 1.1rem;
  color: #3b82f6;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 40px 20px;
  flex-direction: column;

  @media (min-width: 768px) {
    font-size: 1.2rem;
    flex-direction: row;
    gap: 12px;
    padding: 50px 0;
  }

  @media (min-width: 1024px) {
    font-size: 1.3rem;
    padding: 60px 0;
  }
`;

export default function AssignedStudents() {
  const [students, setStudents] = useState([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('factoken');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setEmail(decoded.email);
      } catch (error) {
        console.error("Token decode error:", error.message);
      }
    }
  }, []);

  useEffect(() => {
    if (email) {
      axios.get(`http://localhost:5000/api/faculty/students/${email}`)
        .then(res => {
          setStudents(res.data);
          setLoading(false);
        })
        .catch(err => {
          console.error("Fetch error:", err);
          setLoading(false);
        });
    }
  }, [email]);

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getCGPAColor = (cgpa) => {
    const score = parseFloat(cgpa);
    if (score >= 9.0) return '#059669';
    if (score >= 8.0) return '#0891b2';
    if (score >= 7.0) return '#ea580c';
    return '#dc2626';
  };

  const getTotalDomains = () => {
    const domains = new Set(students.map(student => student.domain));
    return domains.size;
  };

  const getAverageCGPA = () => {
    if (students.length === 0) return 0;
    const total = students.reduce((sum, student) => sum + parseFloat(student.cgpa), 0);
    return (total / students.length).toFixed(2);
  };

  if (loading) {
    return (
      <FacultyLayout title="">
        <LoadingContainer>
          <Spinner />
          <p>Loading your students...</p>
        </LoadingContainer>
      </FacultyLayout>
    );
  }

  return (
    <FacultyLayout title="">
      <PageContainer>
        <Wrapper>
          <Header>
            <Title>
              <TitleIcon />
              <span>Assigned Students</span>
            </Title>
            <Subtitle>Manage and review your assigned student applications</Subtitle>
          </Header>

          {!loading && students.length > 0 && (
            <StatsContainer>
              <StatCard>
                <StatNumber>{students.length}</StatNumber>
                <StatLabel>Students</StatLabel>
              </StatCard>
              <StatCard>
                <StatNumber>{getTotalDomains()}</StatNumber>
                <StatLabel>Domains</StatLabel>
              </StatCard>
              <StatCard>
                <StatNumber>{getAverageCGPA()}</StatNumber>
                <StatLabel>Avg CGPA</StatLabel>
              </StatCard>
              <StatCard>
                <StatNumber>{students.filter(s => s.resume).length}</StatNumber>
                <StatLabel>Resumes</StatLabel>
              </StatCard>
            </StatsContainer>
          )}

          {students.length === 0 ? (
            <NoStudents>
              <NoStudentsIcon />
              <div>No students assigned yet.</div>
              <div style={{ 
                fontSize: '0.85rem', 
                marginTop: '8px', 
                color: '#94a3b8',
                padding: '0 20px'
              }}>
                Students will appear here once they are assigned to you.
              </div>
            </NoStudents>
          ) : (
            <Grid>
              {students.map((student, index) => (
                <Card key={student.id || index}>
                  <StudentHeader>
                    <StudentAvatar>
                      {getInitials(student.name)}
                    </StudentAvatar>
                    <StudentInfo>
                      <Name>{student.name}</Name>
                      <StudentId>
                        <FaIdCard />
                        <span>ID: {student.id || 'N/A'}</span>
                      </StudentId>
                    </StudentInfo>
                  </StudentHeader>

                  <DetailGrid>
                    <Detail>
                      <DetailIcon><FaUniversity /></DetailIcon>
                      <DetailText>{student.institution}</DetailText>
                    </Detail>
                    
                    <Detail>
                      <DetailIcon><FaEnvelope /></DetailIcon>
                      <DetailText>{student.email}</DetailText>
                    </Detail>
                    
                    <Detail>
                      <DetailIcon><FaBookOpen /></DetailIcon>
                      <DetailText>{student.domain}</DetailText>
                    </Detail>
                  </DetailGrid>

                  <CGPAContainer>
                    <CGPAIcon />
                    <CGPAText>CGPA</CGPAText>
                    <CGPAValue style={{ color: getCGPAColor(student.cgpa) }}>
                      {student.cgpa}
                    </CGPAValue>
                  </CGPAContainer>

                  {student.resume && (
                    <ResumeLink
                      href={`http://localhost:5000/resume/${student.resume}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ResumeIcon />
                      Download Resume
                    </ResumeLink>
                  )}

                </Card>
              ))}
            </Grid>
          )}
        </Wrapper>
      </PageContainer>
    </FacultyLayout>
  );
}