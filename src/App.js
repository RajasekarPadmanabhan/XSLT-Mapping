import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Paper,
  Box,
  Tabs,
  Tab,
  Button,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  TextField,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Download as DownloadIcon,
  Description as DescriptionIcon,
  Code as CodeIcon,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { parseXSLT, generateMappingSheet } from './utils/xsltParser';

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
  boxShadow: '0 3px 5px 2px rgba(25, 118, 210, .3)',
}));

const StyledFooter = styled(Box)(({ theme }) => ({
  marginTop: 'auto',
  padding: theme.spacing(2),
  backgroundColor: theme.palette.grey[100],
  textAlign: 'center',
  borderTop: `1px solid ${theme.palette.divider}`,
}));

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  margin: theme.spacing(2, 0),
  borderRadius: theme.spacing(2),
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
}));

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function App() {
  const [tabValue, setTabValue] = useState(0);
  const [xsltContent, setXsltContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [alert, setAlert] = useState(null);
  const [mappingData, setMappingData] = useState(null);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    clearData();
  };

  const clearData = () => {
    setXsltContent('');
    setSelectedFile(null);
    setAlert(null);
    setMappingData(null);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['.xsl', '.xslt', '.xml'];
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      
      if (!allowedTypes.includes(fileExtension)) {
        setAlert({ type: 'error', message: 'Please select a valid XSLT file (.xsl, .xslt, or .xml)' });
        return;
      }

      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setXsltContent(e.target.result);
        setAlert(null);
      };
      reader.readAsText(file);
    }
  };

  const handleProcessXSLT = async () => {
    if (!xsltContent.trim()) {
      setAlert({ type: 'error', message: 'Please provide XSLT content either by uploading a file or pasting content.' });
      return;
    }

    setIsProcessing(true);
    setAlert(null);

    try {
      const mappings = parseXSLT(xsltContent);
      if (mappings.length === 0) {
        setAlert({ type: 'warning', message: 'No mapping conditions found in the XSLT file.' });
      } else {
        setMappingData(mappings);
        setAlert({ type: 'success', message: `Successfully extracted ${mappings.length} mapping conditions!` });
      }
    } catch (error) {
      setAlert({ type: 'error', message: `Error processing XSLT: ${error.message}` });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = (format) => {
    if (!mappingData) return;
    
    try {
      generateMappingSheet(mappingData, format, selectedFile?.name || 'xslt-mapping');
      setAlert({ type: 'success', message: `Mapping sheet downloaded as ${format.toUpperCase()}!` });
    } catch (error) {
      setAlert({ type: 'error', message: `Error generating ${format.toUpperCase()}: ${error.message}` });
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Header */}
      <StyledAppBar position="static">
        <Toolbar>
          <DescriptionIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            XSLT to Mapping Sheet Converter
          </Typography>
        </Toolbar>
      </StyledAppBar>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ flex: 1, py: 4 }}>
        {/* Hero Section */}
        <StyledPaper elevation={3}>
          <Box textAlign="center" mb={3}>
            <Typography variant="h3" component="h1" gutterBottom color="primary" fontWeight="bold">
              Transform XSLT to Mapping Sheet
            </Typography>
            <Typography variant="h6" color="text.secondary" paragraph>
              This tool extracts mapping schema from XSLT files and converts it into downloadable CSV or XLSX format.
            </Typography>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Tabs */}
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} centered>
              <Tab 
                icon={<CloudUploadIcon />} 
                label="Upload XSLT File" 
                iconPosition="start"
              />
              <Tab 
                icon={<CodeIcon />} 
                label="Paste XSLT" 
                iconPosition="start"
              />
            </Tabs>
          </Box>

          {/* Tab Panels */}
          <TabPanel value={tabValue} index={0}>
            <Box textAlign="center" py={4}>
              <Button
                component="label"
                variant="contained"
                startIcon={<CloudUploadIcon />}
                size="large"
                sx={{ mb: 2 }}
              >
                Choose XSLT File
                <VisuallyHiddenInput
                  type="file"
                  accept=".xsl,.xslt,.xml"
                  onChange={handleFileUpload}
                />
              </Button>
              
              {selectedFile && (
                <Box mt={2}>
                  <Chip 
                    label={`Selected: ${selectedFile.name}`} 
                    color="primary" 
                    variant="outlined"
                  />
                </Box>
              )}
              
              <Typography variant="body2" color="text.secondary" mt={2}>
                Accepted formats: .xsl, .xslt, .xml
              </Typography>
            </Box>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Paste your XSLT content below:
              </Typography>
              <TextField
                multiline
                rows={20}
                fullWidth
                variant="outlined"
                value={xsltContent}
                onChange={(e) => setXsltContent(e.target.value)}
                placeholder="Paste your XSLT content here..."
                sx={{
                  fontFamily: 'monospace',
                  '& .MuiInputBase-input': {
                    fontFamily: 'monospace',
                    fontSize: '14px',
                  },
                }}
              />
            </Box>
          </TabPanel>

          {/* Alert Messages */}
          {alert && (
            <Box mt={3}>
              <Alert severity={alert.type} onClose={() => setAlert(null)}>
                {alert.message}
              </Alert>
            </Box>
          )}

          {/* Process Button */}
          <Box textAlign="center" mt={4}>
            <Button
              variant="contained"
              size="large"
              onClick={handleProcessXSLT}
              disabled={isProcessing || !xsltContent.trim()}
              startIcon={isProcessing ? <CircularProgress size={20} /> : <DescriptionIcon />}
            >
              {isProcessing ? 'Processing...' : 'Extract Mappings'}
            </Button>
          </Box>

          {/* Download Section */}
          {mappingData && (
            <Box mt={4} textAlign="center">
              <Typography variant="h6" gutterBottom>
                Download Mapping Sheet
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleDownload('csv')}
                >
                  Download CSV
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleDownload('xlsx')}
                >
                  Download XLSX
                </Button>
              </Box>
              <Typography variant="body2" color="text.secondary" mt={2}>
                Found {mappingData.length} mapping conditions
              </Typography>
            </Box>
          )}
        </StyledPaper>
      </Container>

      {/* Footer */}
      <StyledFooter>
        <Typography variant="body2" color="text.secondary">
          © 2025 XSLT to Mapping Sheet Converter. Built with React & Material UI.
        </Typography>
      </StyledFooter>
    </Box>
  );
}

export default App;
