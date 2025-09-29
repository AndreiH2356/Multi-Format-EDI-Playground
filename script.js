// EDI Playground JavaScript
class EDIPlayground {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.updateUI();
        
        // Initialize mapper state
        this.fieldMappings = new Map(); // Maps business terms to EDI field data
        this.parsedFields = []; // Array of parsed EDI fields
        this.draggedField = null; // Currently dragged field
        
        this.initializeDragAndDrop();
    }

    initializeElements() {
        // Form elements
        this.sourceFormatRadios = document.querySelectorAll('input[name="sourceFormat"]');
        this.sourceEditor = document.getElementById('sourceEditor');
        this.targetEditor = document.getElementById('targetEditor');
        
        // Buttons
        this.convertBtn = document.getElementById('convertBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.loadSampleBtn = document.getElementById('loadSampleBtn');
        this.copyBtn = document.getElementById('copyBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.exportReportBtn = document.getElementById('exportReportBtn');
        
        // UI elements
        this.sourceTitle = document.getElementById('sourceTitle');
        this.targetTitle = document.getElementById('targetTitle');
        this.sourceInfo = document.getElementById('sourceInfo');
        this.targetInfo = document.getElementById('targetInfo');
        this.sourceStats = document.getElementById('sourceStats');
        this.targetStats = document.getElementById('targetStats');
        
        // Analysis elements
        this.structureAnalysis = document.getElementById('structureAnalysis');
        this.segmentAnalysis = document.getElementById('segmentAnalysis');
        
        // Validation elements
        this.validationSettings = document.getElementById('validationSettings');
        this.validationResults = document.getElementById('validationResults');
        this.ediVersion = document.getElementById('ediVersion');
        this.validationLevel = document.getElementById('validationLevel');
        this.checkMandatory = document.getElementById('checkMandatory');
        this.checkCounts = document.getElementById('checkCounts');
        this.validationStatus = document.getElementById('validationStatus');
        this.errorCount = document.getElementById('errorCount');
        this.warningCount = document.getElementById('warningCount');
        this.detectedVersion = document.getElementById('detectedVersion');
        this.validationReport = document.getElementById('validationReport');
        
        // Comparison elements
        this.comparisonTitle1 = document.getElementById('comparisonTitle1');
        this.comparisonTitle2 = document.getElementById('comparisonTitle2');
        this.comparisonList1 = document.getElementById('comparisonList1');
        this.comparisonList2 = document.getElementById('comparisonList2');
        
        // Mapper elements
        this.mapperInterface = document.getElementById('mapperInterface');
        this.templateSelect = document.getElementById('templateSelect');
        this.parseFieldsBtn = document.getElementById('parseFieldsBtn');
        this.exportMappingBtn = document.getElementById('exportMappingBtn');
        this.ediFieldsList = document.getElementById('ediFieldsList');
        this.businessTermsList = document.getElementById('businessTermsList');
        this.ediFieldCount = document.getElementById('ediFieldCount');
        this.mappingCount = document.getElementById('mappingCount');
        this.mappingPreview = document.getElementById('mappingPreview');
        this.exportCsvBtn = document.getElementById('exportCsvBtn');
        this.exportJsonBtn = document.getElementById('exportJsonBtn');
        this.exportXmlBtn = document.getElementById('exportXmlBtn');
        this.clearMappingBtn = document.getElementById('clearMappingBtn');
    }

    bindEvents() {
        // Format selection
        this.sourceFormatRadios.forEach(radio => {
            radio.addEventListener('change', () => this.updateUI());
        });

        // Button events
        this.convertBtn.addEventListener('click', () => this.convert());
        this.clearBtn.addEventListener('click', () => this.clear());
        this.loadSampleBtn.addEventListener('click', () => this.loadSample());
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.downloadBtn.addEventListener('click', () => this.downloadFile());
        this.exportReportBtn.addEventListener('click', () => this.exportValidationReport());

        // Mapper events
        this.parseFieldsBtn.addEventListener('click', () => this.parseEdiFields());
        this.templateSelect.addEventListener('change', () => this.loadTemplate());
        this.exportMappingBtn.addEventListener('click', () => this.exportMapping());
        this.exportCsvBtn.addEventListener('click', () => this.exportToCsv());
        this.exportJsonBtn.addEventListener('click', () => this.exportToJson());
        this.exportXmlBtn.addEventListener('click', () => this.exportToXml());
        this.clearMappingBtn.addEventListener('click', () => this.clearAllMappings());

        // Text area events
        this.sourceEditor.addEventListener('input', () => {
            this.updateStats();
            this.analyzeMessage();
        });
    }

    getSelectedFormat() {
        return document.querySelector('input[name="sourceFormat"]:checked').value;
    }

    updateUI() {
        const format = this.getSelectedFormat();
        
        // Clear any existing validation highlights when switching modes
        this.clearValidationHighlights();
        
        // Show/hide UI elements based on format
        if (format === 'edi-json' || format === 'edi-xml' || format === 'json-edi' || format === 'xml-edi') {
            this.downloadBtn.style.display = 'inline-block';
            this.validationSettings.style.display = 'none';
            this.validationResults.style.display = 'none';
            this.mapperInterface.style.display = 'none';
            this.convertBtn.textContent = '🔄 Convert';
        } else if (format === 'validate') {
            this.downloadBtn.style.display = 'none';
            this.validationSettings.style.display = 'block';
            this.validationResults.style.display = 'block';
            this.mapperInterface.style.display = 'none';
            this.convertBtn.textContent = '🔍 Validate';
        } else if (format === 'mapper') {
            this.downloadBtn.style.display = 'none';
            this.validationSettings.style.display = 'none';
            this.validationResults.style.display = 'none';
            this.mapperInterface.style.display = 'block';
            this.convertBtn.textContent = '🗺️ Parse Fields';
        } else {
            this.downloadBtn.style.display = 'none';
            this.validationSettings.style.display = 'none';
            this.validationResults.style.display = 'none';
            this.mapperInterface.style.display = 'none';
            this.convertBtn.textContent = '🔄 Convert';
        }
        
        if (format === 'edifact') {
            this.sourceTitle.textContent = 'EDIFACT Input';
            this.targetTitle.textContent = 'ANSI X12 Output';
            this.sourceInfo.textContent = 'UN/EDIFACT';
            this.targetInfo.textContent = 'ANSI X12';
            this.comparisonTitle1.textContent = 'EDIFACT Features';
            this.comparisonTitle2.textContent = 'ANSI X12 Features';
        } else if (format === 'x12') {
            this.sourceTitle.textContent = 'ANSI X12 Input';
            this.targetTitle.textContent = 'EDIFACT Output';
            this.sourceInfo.textContent = 'ANSI X12';
            this.targetInfo.textContent = 'UN/EDIFACT';
            this.comparisonTitle1.textContent = 'ANSI X12 Features';
            this.comparisonTitle2.textContent = 'EDIFACT Features';
        } else if (format === 'edi-json') {
            this.sourceTitle.textContent = 'EDI Input';
            this.targetTitle.textContent = 'JSON Output';
            this.sourceInfo.textContent = 'EDI Message';
            this.targetInfo.textContent = 'JSON Format';
            this.comparisonTitle1.textContent = 'EDI Features';
            this.comparisonTitle2.textContent = 'JSON Benefits';
        } else if (format === 'edi-xml') {
            this.sourceTitle.textContent = 'EDI Input';
            this.targetTitle.textContent = 'XML Output';
            this.sourceInfo.textContent = 'EDI Message';
            this.targetInfo.textContent = 'XML Format';
            this.comparisonTitle1.textContent = 'EDI Features';
            this.comparisonTitle2.textContent = 'XML Benefits';
        } else if (format === 'json-edi') {
            this.sourceTitle.textContent = 'JSON Input';
            this.targetTitle.textContent = 'EDI Output';
            this.sourceInfo.textContent = 'JSON Format';
            this.targetInfo.textContent = 'EDI Message';
            this.comparisonTitle1.textContent = 'JSON Features';
            this.comparisonTitle2.textContent = 'EDI Benefits';
        } else if (format === 'xml-edi') {
            this.sourceTitle.textContent = 'XML Input';
            this.targetTitle.textContent = 'EDI Output';
            this.sourceInfo.textContent = 'XML Format';
            this.targetInfo.textContent = 'EDI Message';
            this.comparisonTitle1.textContent = 'XML Features';
            this.comparisonTitle2.textContent = 'EDI Benefits';
        } else if (format === 'validate') {
            this.sourceTitle.textContent = 'EDI Input for Validation';
            this.targetTitle.textContent = 'Validation Results';
            this.sourceInfo.textContent = 'EDI Message';
            this.targetInfo.textContent = 'Validation Report';
            this.comparisonTitle1.textContent = 'Validation Rules';
            this.comparisonTitle2.textContent = 'Standards Compliance';
        } else if (format === 'mapper') {
            this.sourceTitle.textContent = 'EDI Input for Mapping';
            this.targetTitle.textContent = 'Field Mapping Results';
            this.sourceInfo.textContent = 'EDI Message';
            this.targetInfo.textContent = 'Business Terms';
            this.comparisonTitle1.textContent = 'EDI Field Structure';
            this.comparisonTitle2.textContent = 'Business Terminology';
        }

        this.updateComparisonLists();
        this.updateStats();
    }

    updateComparisonLists() {
        const format = this.getSelectedFormat();
        
        if (format === 'edifact') {
            this.comparisonList1.innerHTML = `
                <li>Segment terminator: ' (apostrophe)</li>
                <li>Element separator: + (plus)</li>
                <li>Component separator: : (colon)</li>
                <li>Release character: ? (question mark)</li>
                <li>Decimal notation: , (comma)</li>
            `;
            this.comparisonList2.innerHTML = `
                <li>Segment terminator: ~ (tilde)</li>
                <li>Element separator: * (asterisk)</li>
                <li>Component separator: > (greater than)</li>
                <li>Release character: \\ (backslash)</li>
                <li>Decimal notation: . (period)</li>
            `;
        } else if (format === 'x12') {
            this.comparisonList1.innerHTML = `
                <li>Segment terminator: ~ (tilde)</li>
                <li>Element separator: * (asterisk)</li>
                <li>Component separator: > (greater than)</li>
                <li>Release character: \\ (backslash)</li>
                <li>Decimal notation: . (period)</li>
            `;
            this.comparisonList2.innerHTML = `
                <li>Segment terminator: ' (apostrophe)</li>
                <li>Element separator: + (plus)</li>
                <li>Component separator: : (colon)</li>
                <li>Release character: ? (question mark)</li>
                <li>Decimal notation: , (comma)</li>
            `;
        } else if (format === 'edi-json') {
            this.comparisonList1.innerHTML = `
                <li>Fixed-width format</li>
                <li>Positional data elements</li>
                <li>Compact but hard to read</li>
                <li>Industry-specific syntax</li>
                <li>Legacy system compatible</li>
            `;
            this.comparisonList2.innerHTML = `
                <li>Human-readable structure</li>
                <li>Named key-value pairs</li>
                <li>Easy to parse and validate</li>
                <li>Web API friendly</li>
                <li>Modern application support</li>
            `;
        } else if (format === 'edi-xml') {
            this.comparisonList1.innerHTML = `
                <li>Fixed-width format</li>
                <li>Positional data elements</li>
                <li>Compact but hard to read</li>
                <li>Industry-specific syntax</li>
                <li>Legacy system compatible</li>
            `;
            this.comparisonList2.innerHTML = `
                <li>Self-documenting structure</li>
                <li>Schema validation support</li>
                <li>Hierarchical data representation</li>
                <li>Enterprise integration friendly</li>
                <li>XSLT transformation support</li>
            `;
        } else if (format === 'json-edi') {
            this.comparisonList1.innerHTML = `
                <li>Human-readable structure</li>
                <li>Named key-value pairs</li>
                <li>Easy to parse and validate</li>
                <li>Web API friendly</li>
                <li>Modern application support</li>
            `;
            this.comparisonList2.innerHTML = `
                <li>Industry standard format</li>
                <li>Compact transmission size</li>
                <li>Legacy system compatible</li>
                <li>Established trading protocols</li>
                <li>Regulatory compliance ready</li>
            `;
        } else if (format === 'xml-edi') {
            this.comparisonList1.innerHTML = `
                <li>Self-documenting structure</li>
                <li>Schema validation support</li>
                <li>Hierarchical data representation</li>
                <li>Enterprise integration friendly</li>
                <li>XSLT transformation support</li>
            `;
            this.comparisonList2.innerHTML = `
                <li>Industry standard format</li>
                <li>Compact transmission size</li>
                <li>Legacy system compatible</li>
                <li>Established trading protocols</li>
                <li>Regulatory compliance ready</li>
            `;
        } else if (format === 'validate') {
            this.comparisonList1.innerHTML = `
                <li>Segment structure validation</li>
                <li>Mandatory element checking</li>
                <li>Data type validation</li>
                <li>Length constraints</li>
                <li>Code list validation</li>
            `;
            this.comparisonList2.innerHTML = `
                <li>EDIFACT D.96A - D.07A support</li>
                <li>ANSI X12 4010/5010 compliance</li>
                <li>HIPAA transaction sets</li>
                <li>Custom validation rules</li>
                <li>Detailed error reporting</li>
            `;
        } else if (format === 'mapper') {
            this.comparisonList1.innerHTML = `
                <li>Segment-based field extraction</li>
                <li>Position-aware element parsing</li>
                <li>Composite element breakdown</li>
                <li>Data type recognition</li>
                <li>Hierarchical structure mapping</li>
            `;
            this.comparisonList2.innerHTML = `
                <li>Human-readable field names</li>
                <li>Business context mapping</li>
                <li>Template-based translations</li>
                <li>CSV/JSON export formats</li>
                <li>Reusable mapping configurations</li>
            `;
        }
    }

    updateStats() {
        const sourceText = this.sourceEditor.value;
        const targetText = this.targetEditor.value;
        
        const sourceLines = sourceText ? sourceText.split('\n').length : 0;
        const targetLines = targetText ? targetText.split('\n').length : 0;
        
        this.sourceStats.textContent = `Lines: ${sourceLines} | Characters: ${sourceText.length}`;
        this.targetStats.textContent = `Lines: ${targetLines} | Characters: ${targetText.length}`;
    }

    convert() {
        const sourceText = this.sourceEditor.value.trim();
        if (!sourceText) {
            alert('Please enter an EDI message to convert.');
            return;
        }

        const format = this.getSelectedFormat();
        let convertedText;

        try {
            if (format === 'validate') {
                // Only allow validation when validate radio option is selected
                this.validateEdi(sourceText);
                return; // Validation handles its own output
            } else if (format === 'mapper') {
                // Parse EDI fields for mapping
                this.parseEdiFields();
                return; // Mapper handles its own output
            } else if (format === 'edifact') {
                convertedText = this.convertEdifactToX12(sourceText);
            } else if (format === 'x12') {
                convertedText = this.convertX12ToEdifact(sourceText);
            } else if (format === 'edi-json') {
                convertedText = this.convertEdiToJson(sourceText);
            } else if (format === 'edi-xml') {
                convertedText = this.convertEdiToXml(sourceText);
            } else if (format === 'json-edi') {
                convertedText = this.convertJsonToEdi(sourceText);
            } else if (format === 'xml-edi') {
                convertedText = this.convertXmlToEdi(sourceText);
            } else {
                alert('Please select a valid conversion type.');
                return;
            }
            
            this.targetEditor.value = convertedText;
            this.updateStats();
            this.showConversionSuccess();
        } catch (error) {
            alert(`Conversion error: ${error.message}`);
        }
    }

    convertEdifactToX12(edifactText) {
        // Basic EDIFACT to X12 conversion
        let x12Text = edifactText;
        
        // Replace separators
        x12Text = x12Text.replace(/'/g, '~');  // Segment terminator
        x12Text = x12Text.replace(/\+/g, '*'); // Element separator
        x12Text = x12Text.replace(/:/g, '>');  // Component separator
        x12Text = x12Text.replace(/\?/g, '\\'); // Release character
        x12Text = x12Text.replace(/,(\d)/g, '.$1'); // Decimal notation
        
        // Basic segment mapping
        const segmentMappings = {
            'UNB': 'ISA',
            'UNH': 'ST',
            'UNT': 'SE',
            'UNZ': 'IEA',
            'BGM': 'BIG',
            'DTM': 'DTM',
            'NAD': 'N1'
        };
        
        // Apply segment mappings
        for (const [edifact, x12] of Object.entries(segmentMappings)) {
            const regex = new RegExp(`\\b${edifact}\\b`, 'g');
            x12Text = x12Text.replace(regex, x12);
        }
        
        return x12Text;
    }

    convertX12ToEdifact(x12Text) {
        // Basic X12 to EDIFACT conversion
        let edifactText = x12Text;
        
        // Replace separators
        edifactText = edifactText.replace(/~/g, "'");  // Segment terminator
        edifactText = edifactText.replace(/\*/g, '+'); // Element separator
        edifactText = edifactText.replace(/>/g, ':');  // Component separator
        edifactText = edifactText.replace(/\\/g, '?'); // Release character
        edifactText = edifactText.replace(/\.(\d)/g, ',$1'); // Decimal notation
        
        // Basic segment mapping
        const segmentMappings = {
            'ISA': 'UNB',
            'ST': 'UNH',
            'SE': 'UNT',
            'IEA': 'UNZ',
            'BIG': 'BGM',
            'DTM': 'DTM',
            'N1': 'NAD'
        };
        
        // Apply segment mappings
        for (const [x12, edifact] of Object.entries(segmentMappings)) {
            const regex = new RegExp(`\\b${x12}\\b`, 'g');
            edifactText = edifactText.replace(regex, edifact);
        }
        
        return edifactText;
    }

    convertEdiToJson(ediText) {
        // Detect format and parse accordingly
        const isEdifact = ediText.includes("'") && ediText.includes('+');
        const segmentTerminator = isEdifact ? "'" : '~';
        const elementSeparator = isEdifact ? '+' : '*';
        const componentSeparator = isEdifact ? ':' : '>';
        
        const segments = ediText.split(segmentTerminator).filter(s => s.trim());
        const jsonStructure = {
            format: isEdifact ? 'EDIFACT' : 'ANSI X12',
            timestamp: new Date().toISOString(),
            segments: [],
            summary: {
                totalSegments: segments.length,
                messageType: this.detectMessageType(segments, isEdifact)
            }
        };

        segments.forEach((segment, index) => {
            const elements = segment.split(elementSeparator);
            const segmentTag = elements[0] || 'Unknown';
            
            const segmentObj = {
                position: index + 1,
                tag: segmentTag,
                elements: elements.slice(1).map((element, elemIndex) => {
                    const components = element.split(componentSeparator);
                    return {
                        position: elemIndex + 1,
                        value: element,
                        components: components.length > 1 ? components : undefined
                    };
                })
            };
            
            // Add semantic meaning for common segments
            this.addSemanticMeaning(segmentObj, isEdifact);
            
            jsonStructure.segments.push(segmentObj);
        });

        return JSON.stringify(jsonStructure, null, 2);
    }

    convertEdiToXml(ediText) {
        // Detect format and parse accordingly
        const isEdifact = ediText.includes("'") && ediText.includes('+');
        const segmentTerminator = isEdifact ? "'" : '~';
        const elementSeparator = isEdifact ? '+' : '*';
        const componentSeparator = isEdifact ? ':' : '>';
        
        const segments = ediText.split(segmentTerminator).filter(s => s.trim());
        const messageType = this.detectMessageType(segments, isEdifact);
        
        let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        xml += `<edi-message format="${isEdifact ? 'EDIFACT' : 'ANSI-X12'}" timestamp="${new Date().toISOString()}">\n`;
        xml += `  <summary>\n`;
        xml += `    <total-segments>${segments.length}</total-segments>\n`;
        xml += `    <message-type>${this.escapeXml(messageType)}</message-type>\n`;
        xml += `  </summary>\n`;
        xml += `  <segments>\n`;

        segments.forEach((segment, index) => {
            const elements = segment.split(elementSeparator);
            const segmentTag = elements[0] || 'Unknown';
            
            xml += `    <segment position="${index + 1}" tag="${this.escapeXml(segmentTag)}">\n`;
            
            elements.slice(1).forEach((element, elemIndex) => {
                const components = element.split(componentSeparator);
                xml += `      <element position="${elemIndex + 1}">\n`;
                xml += `        <value>${this.escapeXml(element)}</value>\n`;
                
                if (components.length > 1) {
                    xml += `        <components>\n`;
                    components.forEach((component, compIndex) => {
                        xml += `          <component position="${compIndex + 1}">${this.escapeXml(component)}</component>\n`;
                    });
                    xml += `        </components>\n`;
                }
                
                xml += `      </element>\n`;
            });
            
            xml += `    </segment>\n`;
        });

        xml += `  </segments>\n`;
        xml += `</edi-message>`;
        
        return xml;
    }

    detectMessageType(segments, isEdifact) {
        if (segments.length === 0) return 'Unknown';
        
        const firstSegment = segments[0];
        
        if (isEdifact) {
            if (firstSegment.includes('INVOIC')) return 'Invoice (INVOIC)';
            if (firstSegment.includes('ORDERS')) return 'Purchase Order (ORDERS)';
            if (firstSegment.includes('DESADV')) return 'Despatch Advice (DESADV)';
            if (firstSegment.includes('REMADV')) return 'Remittance Advice (REMADV)';
            if (firstSegment.startsWith('UNB')) return 'Interchange Header';
        } else {
            if (firstSegment.includes('810')) return 'Invoice (810)';
            if (firstSegment.includes('850')) return 'Purchase Order (850)';
            if (firstSegment.includes('856')) return 'Ship Notice (856)';
            if (firstSegment.includes('820')) return 'Payment Order (820)';
            if (firstSegment.startsWith('ISA')) return 'Interchange Header';
        }
        
        return 'Unknown Message Type';
    }

    addSemanticMeaning(segmentObj, isEdifact) {
        const tag = segmentObj.tag;
        const meanings = {
            // EDIFACT segments
            'UNB': 'Interchange Header',
            'UNH': 'Message Header',
            'UNT': 'Message Trailer',
            'UNZ': 'Interchange Trailer',
            'BGM': 'Beginning of Message',
            'DTM': 'Date/Time/Period',
            'NAD': 'Name and Address',
            'LIN': 'Line Item',
            'QTY': 'Quantity',
            'PRI': 'Price Details',
            // X12 segments
            'ISA': 'Interchange Control Header',
            'GS': 'Functional Group Header',
            'ST': 'Transaction Set Header',
            'SE': 'Transaction Set Trailer',
            'GE': 'Functional Group Trailer',
            'IEA': 'Interchange Control Trailer',
            'BIG': 'Beginning Segment for Invoice',
            'N1': 'Name',
            'IT1': 'Baseline Item Data'
        };
        
        if (meanings[tag]) {
            segmentObj.description = meanings[tag];
        }
    }

    escapeXml(text) {
        return text.toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    convertJsonToEdi(jsonText) {
        try {
            const jsonData = JSON.parse(jsonText);
            
            // Check if it's a structured EDI JSON (from our convertEdiToJson output)
            if (jsonData.segments && Array.isArray(jsonData.segments)) {
                return this.convertStructuredJsonToEdi(jsonData);
            }
            
            // Check if it's a business data JSON (from field mapper export)
            if (this.isBusinessDataJson(jsonData)) {
                return this.convertBusinessJsonToEdi(jsonData);
            }
            
            // Try to convert generic JSON to EDI
            return this.convertGenericJsonToEdi(jsonData);
            
        } catch (error) {
            throw new Error(`Invalid JSON format: ${error.message}`);
        }
    }

    convertXmlToEdi(xmlText) {
        try {
            // Parse XML using DOMParser
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
            
            // Check for parsing errors
            const parseError = xmlDoc.querySelector('parsererror');
            if (parseError) {
                throw new Error('Invalid XML format');
            }
            
            // Check if it's a structured EDI XML (from our convertEdiToXml output)
            const ediMessage = xmlDoc.querySelector('edi-message');
            if (ediMessage) {
                return this.convertStructuredXmlToEdi(xmlDoc);
            }
            
            // Check if it's a business data XML (from field mapper export)
            const ediMapping = xmlDoc.querySelector('edi-mapping');
            if (ediMapping) {
                return this.convertBusinessXmlToEdi(xmlDoc);
            }
            
            // Try to convert generic XML to EDI
            return this.convertGenericXmlToEdi(xmlDoc);
            
        } catch (error) {
            throw new Error(`XML conversion error: ${error.message}`);
        }
    }

    convertStructuredJsonToEdi(jsonData) {
        const isEdifact = jsonData.format === 'EDIFACT';
        const segmentTerminator = isEdifact ? "'" : '~';
        const elementSeparator = isEdifact ? '+' : '*';
        const componentSeparator = isEdifact ? ':' : '>';
        
        let ediText = '';
        
        jsonData.segments.forEach(segment => {
            ediText += segment.tag;
            
            if (segment.elements && segment.elements.length > 0) {
                segment.elements.forEach(element => {
                    ediText += elementSeparator;
                    
                    if (element.components && element.components.length > 1) {
                        ediText += element.components.join(componentSeparator);
                    } else {
                        ediText += element.value || '';
                    }
                });
            }
            
            ediText += segmentTerminator;
        });
        
        return ediText;
    }

    convertStructuredXmlToEdi(xmlDoc) {
        const ediMessage = xmlDoc.querySelector('edi-message');
        const format = ediMessage.getAttribute('format');
        const isEdifact = format === 'EDIFACT';
        
        const segmentTerminator = isEdifact ? "'" : '~';
        const elementSeparator = isEdifact ? '+' : '*';
        const componentSeparator = isEdifact ? ':' : '>';
        
        let ediText = '';
        const segments = xmlDoc.querySelectorAll('segment');
        
        segments.forEach(segment => {
            const tag = segment.getAttribute('tag');
            ediText += tag;
            
            const elements = segment.querySelectorAll('element');
            elements.forEach(element => {
                ediText += elementSeparator;
                
                const components = element.querySelectorAll('component');
                if (components.length > 0) {
                    const componentValues = Array.from(components).map(comp => comp.textContent);
                    ediText += componentValues.join(componentSeparator);
                } else {
                    const value = element.querySelector('value');
                    ediText += value ? value.textContent : '';
                }
            });
            
            ediText += segmentTerminator;
        });
        
        return ediText;
    }

    isBusinessDataJson(jsonData) {
        // Check if it contains typical business fields
        const businessFields = [
            'invoice_number', 'invoice_date', 'total_amount', 'buyer_name', 
            'seller_name', 'purchase_order', 'quantity', 'unit_price'
        ];
        
        return businessFields.some(field => 
            jsonData.hasOwnProperty(field) || 
            jsonData.hasOwnProperty(field.replace('_', ' ')) ||
            jsonData.hasOwnProperty(field.replace('_', '-'))
        );
    }

    convertBusinessJsonToEdi(jsonData) {
        // Convert business data JSON to a basic EDIFACT invoice structure
        let ediText = '';
        
        // UNB - Interchange Header
        ediText += "UNB+UNOC:3+SENDER:ZZ+RECEIVER:ZZ+" + this.formatDate(new Date()) + ":" + this.formatTime(new Date()) + "+1'";
        
        // UNH - Message Header
        ediText += "UNH+1+INVOIC:D:96A:UN'";
        
        // BGM - Beginning of Message
        const invoiceNumber = jsonData.invoice_number || jsonData['Invoice Number'] || jsonData['invoice-number'] || '12345';
        ediText += `BGM+380+${invoiceNumber}+9'`;
        
        // DTM - Date/Time/Period
        const invoiceDate = jsonData.invoice_date || jsonData['Invoice Date'] || jsonData['invoice-date'];
        if (invoiceDate) {
            const formattedDate = this.parseAndFormatDate(invoiceDate);
            ediText += `DTM+137:${formattedDate}:102'`;
        }
        
        // NAD - Name and Address (Buyer)
        const buyerName = jsonData.buyer_name || jsonData['Buyer Name'] || jsonData['buyer-name'] || 'BUYER';
        ediText += `NAD+BY+${buyerName.substring(0, 35)}'`;
        
        // NAD - Name and Address (Seller)
        const sellerName = jsonData.seller_name || jsonData['Seller Name'] || jsonData['seller-name'] || 'SELLER';
        ediText += `NAD+SU+${sellerName.substring(0, 35)}'`;
        
        // LIN - Line Item
        const itemNumber = jsonData.item_number || jsonData['Item Number'] || jsonData['item-number'] || '1';
        ediText += `LIN+1++${itemNumber}'`;
        
        // QTY - Quantity
        const quantity = jsonData.quantity || jsonData['Quantity'] || '1';
        ediText += `QTY+47:${quantity}'`;
        
        // PRI - Price Details
        const unitPrice = jsonData.unit_price || jsonData['Unit Price'] || jsonData['unit-price'] || '0.00';
        ediText += `PRI+AAA:${unitPrice}'`;
        
        // MOA - Monetary Amount
        const totalAmount = jsonData.total_amount || jsonData['Total Amount'] || jsonData['total-amount'] || '0.00';
        ediText += `MOA+86:${totalAmount}'`;
        
        // UNT - Message Trailer
        const segmentCount = ediText.split("'").length;
        ediText += `UNT+${segmentCount}+1'`;
        
        // UNZ - Interchange Trailer
        ediText += "UNZ+1+1'";
        
        return ediText;
    }

    convertBusinessXmlToEdi(xmlDoc) {
        // Extract business data from XML and convert to EDI
        const businessData = {};
        
        // Extract values from XML structure
        const extractValue = (selector) => {
            const element = xmlDoc.querySelector(selector);
            return element ? element.textContent : null;
        };
        
        // Map common XML elements to business data
        businessData.invoice_number = extractValue('invoice-number value') || extractValue('document invoice-number');
        businessData.invoice_date = extractValue('invoice-date value') || extractValue('document invoice-date');
        businessData.total_amount = extractValue('total-amount value') || extractValue('financial total-amount');
        businessData.buyer_name = extractValue('buyer-name value') || extractValue('party buyer-name');
        businessData.seller_name = extractValue('seller-name value') || extractValue('party seller-name');
        businessData.quantity = extractValue('quantity value') || extractValue('line-items quantity');
        businessData.unit_price = extractValue('unit-price value') || extractValue('line-items unit-price');
        
        return this.convertBusinessJsonToEdi(businessData);
    }

    convertGenericJsonToEdi(jsonData) {
        // Convert generic JSON to a basic EDI structure
        let ediText = '';
        
        // Create a simple EDIFACT structure
        ediText += "UNB+UNOC:3+SENDER:ZZ+RECEIVER:ZZ+" + this.formatDate(new Date()) + ":" + this.formatTime(new Date()) + "+1'";
        ediText += "UNH+1+GENRIC:D:96A:UN'";
        ediText += "BGM+380+JSON_CONVERSION+9'";
        
        // Convert JSON properties to FTX (Free Text) segments
        let segmentCount = 3;
        for (const [key, value] of Object.entries(jsonData)) {
            if (typeof value === 'string' || typeof value === 'number') {
                ediText += `FTX+AAI+++${key}:${value}'`;
                segmentCount++;
            }
        }
        
        ediText += `UNT+${segmentCount + 1}+1'`;
        ediText += "UNZ+1+1'";
        
        return ediText;
    }

    convertGenericXmlToEdi(xmlDoc) {
        // Convert generic XML to a basic EDI structure
        let ediText = '';
        
        ediText += "UNB+UNOC:3+SENDER:ZZ+RECEIVER:ZZ+" + this.formatDate(new Date()) + ":" + this.formatTime(new Date()) + "+1'";
        ediText += "UNH+1+GENRIC:D:96A:UN'";
        ediText += "BGM+380+XML_CONVERSION+9'";
        
        // Extract text content from XML elements
        let segmentCount = 3;
        const elements = xmlDoc.querySelectorAll('*');
        
        for (const element of elements) {
            if (element.children.length === 0 && element.textContent.trim()) {
                const tagName = element.tagName;
                const value = element.textContent.trim();
                ediText += `FTX+AAI+++${tagName}:${value}'`;
                segmentCount++;
                
                // Limit to prevent overly long messages
                if (segmentCount > 50) break;
            }
        }
        
        ediText += `UNT+${segmentCount + 1}+1'`;
        ediText += "UNZ+1+1'";
        
        return ediText;
    }

    formatDate(date) {
        const year = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return year + month + day;
    }

    formatTime(date) {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return hours + minutes;
    }

    parseAndFormatDate(dateString) {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) {
                // Try to parse common date formats
                const formats = [
                    /(\d{4})-(\d{2})-(\d{2})/, // YYYY-MM-DD
                    /(\d{2})\/(\d{2})\/(\d{4})/, // MM/DD/YYYY
                    /(\d{2})-(\d{2})-(\d{4})/, // MM-DD-YYYY
                ];
                
                for (const format of formats) {
                    const match = dateString.match(format);
                    if (match) {
                        const [, p1, p2, p3] = match;
                        // Assume first format is YYYY-MM-DD, others are MM-DD-YYYY
                        const year = format === formats[0] ? p1 : p3;
                        const month = format === formats[0] ? p2 : p1;
                        const day = format === formats[0] ? p3 : p2;
                        return year + month + day;
                    }
                }
                
                return this.formatDate(new Date()).replace(/(\d{2})(\d{2})(\d{2})/, '20$3$1$2');
            }
            
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            return year + month + day;
        } catch (error) {
            return this.formatDate(new Date()).replace(/(\d{2})(\d{2})(\d{2})/, '20$3$1$2');
        }
    }

    validateEdi(ediText) {
        // Ensure validation only runs when validate option is selected
        const format = this.getSelectedFormat();
        if (format !== 'validate') {
            console.warn('Validation attempted but validate option not selected');
            return;
        }

        const validationResults = {
            errors: [],
            warnings: [],
            info: [],
            detectedVersion: 'Unknown',
            isValid: true
        };

        try {
            // Detect EDI format
            const isEdifact = ediText.includes("'") && ediText.includes('+');
            const segmentTerminator = isEdifact ? "'" : '~';
            const elementSeparator = isEdifact ? '+' : '*';
            const componentSeparator = isEdifact ? ':' : '>';
            
            const segments = ediText.split(segmentTerminator).filter(s => s.trim());
            
            // Auto-detect version if needed
            const selectedVersion = this.ediVersion.value;
            if (selectedVersion === 'auto') {
                validationResults.detectedVersion = this.detectEdiVersion(segments, isEdifact);
            } else {
                validationResults.detectedVersion = selectedVersion.toUpperCase();
            }

            // Basic structure validation
            this.validateBasicStructure(segments, isEdifact, validationResults);
            
            // Segment-specific validation
            this.validateSegments(segments, isEdifact, validationResults);
            
            // Message-specific validation
            this.validateMessageStructure(segments, isEdifact, validationResults);
            
            // Apply validation level settings
            this.applyValidationLevel(validationResults);
            
            // Update UI with results
            this.displayValidationResults(validationResults);
            
        } catch (error) {
            validationResults.errors.push({
                type: 'SYSTEM_ERROR',
                message: `Validation failed: ${error.message}`,
                location: 'System',
                suggestion: 'Check message format and try again'
            });
            this.displayValidationResults(validationResults);
        }
    }

    detectEdiVersion(segments, isEdifact) {
        if (segments.length === 0) return 'Unknown';
        
        const firstSegment = segments[0];
        
        if (isEdifact) {
            // Look for version in UNH segment
            const unhSegment = segments.find(s => s.startsWith('UNH'));
            if (unhSegment) {
                if (unhSegment.includes('D:96A')) return 'D.96A';
                if (unhSegment.includes('D:01B')) return 'D.01B';
                if (unhSegment.includes('D:03B')) return 'D.03B';
                if (unhSegment.includes('D:07A')) return 'D.07A';
            }
            return 'EDIFACT (Unknown Version)';
        } else {
            // Look for version in ISA segment
            if (firstSegment.includes('00401')) return '4010';
            if (firstSegment.includes('00501')) return '5010 (HIPAA)';
            if (firstSegment.includes('00801')) return '8010';
            return 'X12 (Unknown Version)';
        }
    }

    validateBasicStructure(segments, isEdifact, results) {
        if (segments.length === 0) {
            results.errors.push({
                type: 'STRUCTURE_ERROR',
                message: 'No segments found in the message',
                location: 'Message',
                suggestion: 'Ensure the message contains valid EDI segments'
            });
            results.isValid = false;
            return;
        }

        // Check for proper interchange structure
        if (isEdifact) {
            const hasUnb = segments.some(s => s.startsWith('UNB'));
            const hasUnz = segments.some(s => s.startsWith('UNZ'));
            
            if (!hasUnb) {
                results.errors.push({
                    type: 'MISSING_SEGMENT',
                    message: 'Missing UNB (Interchange Header) segment',
                    location: 'Interchange',
                    suggestion: 'EDIFACT messages must start with UNB segment'
                });
                results.isValid = false;
            }
            
            if (!hasUnz) {
                results.errors.push({
                    type: 'MISSING_SEGMENT',
                    message: 'Missing UNZ (Interchange Trailer) segment',
                    location: 'Interchange',
                    suggestion: 'EDIFACT messages must end with UNZ segment'
                });
                results.isValid = false;
            }
        } else {
            const hasIsa = segments.some(s => s.startsWith('ISA'));
            const hasIea = segments.some(s => s.startsWith('IEA'));
            
            if (!hasIsa) {
                results.errors.push({
                    type: 'MISSING_SEGMENT',
                    message: 'Missing ISA (Interchange Control Header) segment',
                    location: 'Interchange',
                    suggestion: 'X12 messages must start with ISA segment'
                });
                results.isValid = false;
            }
            
            if (!hasIea) {
                results.errors.push({
                    type: 'MISSING_SEGMENT',
                    message: 'Missing IEA (Interchange Control Trailer) segment',
                    location: 'Interchange',
                    suggestion: 'X12 messages must end with IEA segment'
                });
                results.isValid = false;
            }
        }
    }

    validateSegments(segments, isEdifact, results) {
        const elementSeparator = isEdifact ? '+' : '*';
        
        segments.forEach((segment, index) => {
            const elements = segment.split(elementSeparator);
            const segmentTag = elements[0];
            const position = index + 1;
            
            // Validate segment tag
            if (!segmentTag || segmentTag.length < 2) {
                results.errors.push({
                    type: 'INVALID_SEGMENT',
                    message: `Invalid or missing segment tag: "${segmentTag}"`,
                    location: `Segment ${position}`,
                    suggestion: 'Segment tags must be 2-3 characters long'
                });
                results.isValid = false;
                return;
            }
            
            // Check for known segment rules
            this.validateSegmentRules(segmentTag, elements, position, isEdifact, results);
        });
    }

    validateSegmentRules(segmentTag, elements, position, isEdifact, results) {
        const segmentRules = this.getSegmentRules(segmentTag, isEdifact);
        
        if (!segmentRules) {
            results.warnings.push({
                type: 'UNKNOWN_SEGMENT',
                message: `Unknown segment type: ${segmentTag}`,
                location: `Segment ${position}`,
                suggestion: 'Verify segment tag is correct for the message type'
            });
            return;
        }
        
        // Check minimum elements
        if (elements.length - 1 < segmentRules.minElements) {
            results.errors.push({
                type: 'INSUFFICIENT_ELEMENTS',
                message: `${segmentTag} segment has ${elements.length - 1} elements, minimum required: ${segmentRules.minElements}`,
                location: `Segment ${position}`,
                suggestion: `Add missing elements to ${segmentTag} segment`
            });
            results.isValid = false;
        }
        
        // Check maximum elements
        if (segmentRules.maxElements && elements.length - 1 > segmentRules.maxElements) {
            results.warnings.push({
                type: 'EXCESS_ELEMENTS',
                message: `${segmentTag} segment has ${elements.length - 1} elements, maximum allowed: ${segmentRules.maxElements}`,
                location: `Segment ${position}`,
                suggestion: `Remove excess elements from ${segmentTag} segment`
            });
        }
        
        // Check mandatory elements
        if (this.checkMandatory.checked && segmentRules.mandatoryElements) {
            segmentRules.mandatoryElements.forEach(elemIndex => {
                if (!elements[elemIndex] || elements[elemIndex].trim() === '') {
                    results.errors.push({
                        type: 'MISSING_MANDATORY',
                        message: `Missing mandatory element at position ${elemIndex} in ${segmentTag} segment`,
                        location: `Segment ${position}, Element ${elemIndex}`,
                        suggestion: `Provide value for mandatory element ${elemIndex}`
                    });
                    results.isValid = false;
                }
            });
        }
    }

    getSegmentRules(segmentTag, isEdifact) {
        const rules = {
            // EDIFACT segments
            'UNB': { minElements: 4, maxElements: 6, mandatoryElements: [1, 2, 3, 4] },
            'UNH': { minElements: 2, maxElements: 4, mandatoryElements: [1, 2] },
            'UNT': { minElements: 2, maxElements: 2, mandatoryElements: [1, 2] },
            'UNZ': { minElements: 2, maxElements: 2, mandatoryElements: [1, 2] },
            'BGM': { minElements: 1, maxElements: 4, mandatoryElements: [1] },
            'DTM': { minElements: 1, maxElements: 1, mandatoryElements: [1] },
            'NAD': { minElements: 1, maxElements: 5, mandatoryElements: [1] },
            'LIN': { minElements: 1, maxElements: 3, mandatoryElements: [1] },
            'QTY': { minElements: 1, maxElements: 1, mandatoryElements: [1] },
            'PRI': { minElements: 1, maxElements: 2, mandatoryElements: [1] },
            
            // X12 segments
            'ISA': { minElements: 16, maxElements: 16, mandatoryElements: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] },
            'GS': { minElements: 8, maxElements: 8, mandatoryElements: [1, 2, 3, 4, 5, 6, 7, 8] },
            'ST': { minElements: 2, maxElements: 3, mandatoryElements: [1, 2] },
            'SE': { minElements: 2, maxElements: 2, mandatoryElements: [1, 2] },
            'GE': { minElements: 2, maxElements: 2, mandatoryElements: [1, 2] },
            'IEA': { minElements: 2, maxElements: 2, mandatoryElements: [1, 2] },
            'BIG': { minElements: 2, maxElements: 4, mandatoryElements: [1, 2] },
            'N1': { minElements: 1, maxElements: 4, mandatoryElements: [1] },
            'IT1': { minElements: 2, maxElements: 25, mandatoryElements: [1, 2] }
        };
        
        return rules[segmentTag];
    }

    validateMessageStructure(segments, isEdifact, results) {
        // Count segments for validation
        if (this.checkCounts.checked) {
            const segmentCounts = {};
            segments.forEach(segment => {
                const tag = segment.split(isEdifact ? '+' : '*')[0];
                segmentCounts[tag] = (segmentCounts[tag] || 0) + 1;
            });
            
            // Check for duplicate control segments
            const controlSegments = isEdifact ? ['UNB', 'UNZ'] : ['ISA', 'IEA'];
            controlSegments.forEach(tag => {
                if (segmentCounts[tag] > 1) {
                    results.warnings.push({
                        type: 'DUPLICATE_SEGMENT',
                        message: `Multiple ${tag} segments found (${segmentCounts[tag]})`,
                        location: 'Message Structure',
                        suggestion: `${tag} segment should appear only once per interchange`
                    });
                }
            });
        }
    }

    applyValidationLevel(results) {
        const level = this.validationLevel.value;
        
        if (level === 'basic') {
            // Keep only structure errors
            results.errors = results.errors.filter(e => 
                e.type === 'STRUCTURE_ERROR' || e.type === 'MISSING_SEGMENT'
            );
            results.warnings = [];
        } else if (level === 'standard') {
            // Keep errors and important warnings
            results.warnings = results.warnings.filter(w => 
                w.type !== 'UNKNOWN_SEGMENT'
            );
        }
        // Strict level keeps all errors and warnings
    }

    displayValidationResults(results) {
        // Update summary
        const errorCount = results.errors.length;
        const warningCount = results.warnings.length;
        
        this.errorCount.textContent = errorCount;
        this.errorCount.className = errorCount > 0 ? 'count-badge error' : 'count-badge';
        
        this.warningCount.textContent = warningCount;
        this.warningCount.className = warningCount > 0 ? 'count-badge warning' : 'count-badge';
        
        this.detectedVersion.textContent = results.detectedVersion;
        
        // Update status
        if (results.isValid && errorCount === 0) {
            this.validationStatus.textContent = 'Valid';
            this.validationStatus.className = 'status-badge valid';
        } else if (errorCount > 0) {
            this.validationStatus.textContent = 'Invalid';
            this.validationStatus.className = 'status-badge invalid';
        } else {
            this.validationStatus.textContent = 'Warning';
            this.validationStatus.className = 'status-badge warning';
        }
        
        // Generate detailed report
        let reportHtml = '';
        
        if (errorCount === 0 && warningCount === 0) {
            reportHtml = '<div class="validation-item info"><div class="validation-message">✅ Message validation completed successfully. No issues found.</div></div>';
        } else {
            // Add errors
            results.errors.forEach(error => {
                reportHtml += this.createValidationItemHtml(error, 'error');
            });
            
            // Add warnings
            results.warnings.forEach(warning => {
                reportHtml += this.createValidationItemHtml(warning, 'warning');
            });
            
            // Add info items
            results.info.forEach(info => {
                reportHtml += this.createValidationItemHtml(info, 'info');
            });
        }
        
        this.validationReport.innerHTML = reportHtml;
        this.targetEditor.value = `Validation completed.\n\nErrors: ${errorCount}\nWarnings: ${warningCount}\nStatus: ${results.isValid ? 'Valid' : 'Invalid'}\nDetected Version: ${results.detectedVersion}\n\nSee detailed report below for more information.`;
        
        // Highlight validation errors in the source editor
        this.highlightValidationErrors(results);
        
        this.updateStats();
        this.showConversionSuccess();
    }

    createValidationItemHtml(item, type) {
        const typeLabel = type.toUpperCase();
        const icon = type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️';
        
        // Extract segment info for navigation
        const segmentMatch = item.location.match(/Segment (\d+)/);
        const segmentNumber = segmentMatch ? segmentMatch[1] : null;
        
        return `
            <div class="validation-item ${type}">
                <div class="validation-item-header">
                    <span class="validation-type">${icon} ${typeLabel}</span>
                    <span class="validation-location clickable" ${segmentNumber ? `data-segment="${segmentNumber}" onclick="ediPlayground.jumpToSegment(${segmentNumber})"` : ''}>${item.location}</span>
                </div>
                <div class="validation-message">${item.message}</div>
                ${item.suggestion ? `<div class="validation-suggestion">💡 ${item.suggestion}</div>` : ''}
            </div>
        `;
    }

    highlightValidationErrors(validationResults) {
        // Clear any existing highlights
        this.clearValidationHighlights();
        
        const ediText = this.sourceEditor.value;
        if (!ediText.trim()) return;
        
        // Detect format and get segment terminator
        const isEdifact = ediText.includes("'") && ediText.includes('+');
        const segmentTerminator = isEdifact ? "'" : '~';
        
        const segments = ediText.split(segmentTerminator);
        const errorSegments = new Set();
        const warningSegments = new Set();
        
        // Collect segments with errors and warnings
        [...validationResults.errors, ...validationResults.warnings].forEach(item => {
            const segmentMatch = item.location.match(/Segment (\d+)/);
            if (segmentMatch) {
                const segmentNum = parseInt(segmentMatch[1]) - 1; // Convert to 0-based index
                if (item.type === 'error' || validationResults.errors.includes(item)) {
                    errorSegments.add(segmentNum);
                } else {
                    warningSegments.add(segmentNum);
                }
            }
        });
        
        // Create overlay with highlights
        this.createValidationOverlay(segments, errorSegments, warningSegments, segmentTerminator);
    }

    createValidationOverlay(segments, errorSegments, warningSegments, segmentTerminator) {
        // For now, let's use a simpler approach - just add visual indicators to the textarea
        // by temporarily changing its background or adding a border effect
        
        if (errorSegments.size > 0 || warningSegments.size > 0) {
            // Add a visual indicator that validation errors exist
            this.sourceEditor.style.boxShadow = errorSegments.size > 0 
                ? '0 0 0 2px rgba(220, 53, 69, 0.3)' 
                : '0 0 0 2px rgba(255, 193, 7, 0.3)';
            
            // Add a small indicator in the corner
            const indicator = document.createElement('div');
            indicator.className = 'validation-indicator';
            indicator.innerHTML = errorSegments.size > 0 
                ? `<span style="color: #dc3545;">❌ ${errorSegments.size} error(s)</span>` 
                : `<span style="color: #ffc107;">⚠️ ${warningSegments.size} warning(s)</span>`;
            
            indicator.style.cssText = `
                position: absolute;
                top: 5px;
                right: 5px;
                background: rgba(255, 255, 255, 0.9);
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 11px;
                font-weight: 500;
                z-index: 10;
                pointer-events: none;
                box-shadow: 0 1px 3px rgba(0,0,0,0.2);
            `;
            
            // Position indicator relative to textarea container
            const textareaContainer = this.sourceEditor.parentElement;
            textareaContainer.style.position = 'relative';
            textareaContainer.appendChild(indicator);
        }
    }

    clearValidationHighlights() {
        // Remove any existing validation overlays, highlight containers, and indicators
        const existingOverlays = document.querySelectorAll('.validation-overlay, .validation-highlights-container, .validation-indicator');
        existingOverlays.forEach(overlay => overlay.remove());
        
        // Clear any box shadow from the textarea
        if (this.sourceEditor) {
            this.sourceEditor.style.boxShadow = '';
        }
    }

    jumpToSegment(segmentNumber) {
        const ediText = this.sourceEditor.value;
        if (!ediText.trim()) return;
        
        // Detect format and get segment terminator
        const isEdifact = ediText.includes("'") && ediText.includes('+');
        const segmentTerminator = isEdifact ? "'" : '~';
        
        const segments = ediText.split(segmentTerminator);
        const targetSegmentIndex = segmentNumber - 1; // Convert to 0-based index
        
        if (targetSegmentIndex >= 0 && targetSegmentIndex < segments.length) {
            // Calculate character position of the target segment
            let charPosition = 0;
            for (let i = 0; i < targetSegmentIndex; i++) {
                charPosition += segments[i].length + 1; // +1 for terminator
            }
            
            // Select the segment text
            const segmentLength = segments[targetSegmentIndex].length;
            this.sourceEditor.focus();
            this.sourceEditor.setSelectionRange(charPosition, charPosition + segmentLength);
            
            // Scroll to the selection
            const lineHeight = 19.5; // Approximate line height for 13px font with 1.5 line-height
            const textBeforeSegment = ediText.substring(0, charPosition);
            const lineNumber = textBeforeSegment.split('\n').length - 1;
            this.sourceEditor.scrollTop = lineNumber * lineHeight - (this.sourceEditor.clientHeight / 2);
            
            // Temporarily highlight the selection
            setTimeout(() => {
                this.sourceEditor.setSelectionRange(charPosition, charPosition);
            }, 2000);
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    exportValidationReport() {
        const reportContent = this.validationReport.innerHTML;
        if (!reportContent || reportContent.includes('Run validation')) {
            alert('No validation report to export. Please run validation first.');
            return;
        }
        
        // Create a simple text version of the report
        const textReport = this.generateTextReport();
        
        const blob = new Blob([textReport], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'edi-validation-report.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showDownloadSuccess();
    }

    generateTextReport() {
        const status = this.validationStatus.textContent;
        const errors = this.errorCount.textContent;
        const warnings = this.warningCount.textContent;
        const version = this.detectedVersion.textContent;
        const timestamp = new Date().toISOString();
        
        let report = `EDI VALIDATION REPORT\n`;
        report += `Generated: ${timestamp}\n`;
        report += `${'='.repeat(50)}\n\n`;
        report += `SUMMARY:\n`;
        report += `Status: ${status}\n`;
        report += `Errors: ${errors}\n`;
        report += `Warnings: ${warnings}\n`;
        report += `Detected Version: ${version}\n\n`;
        
        // Extract text from HTML report
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = this.validationReport.innerHTML;
        
        const items = tempDiv.querySelectorAll('.validation-item');
        if (items.length > 0) {
            report += `DETAILED FINDINGS:\n`;
            report += `${'='.repeat(50)}\n\n`;
            
            items.forEach((item, index) => {
                const type = item.querySelector('.validation-type')?.textContent || '';
                const location = item.querySelector('.validation-location')?.textContent || '';
                const message = item.querySelector('.validation-message')?.textContent || '';
                const suggestion = item.querySelector('.validation-suggestion')?.textContent || '';
                
                report += `${index + 1}. ${type}\n`;
                report += `   Location: ${location}\n`;
                report += `   Message: ${message}\n`;
                if (suggestion) {
                    report += `   Suggestion: ${suggestion}\n`;
                }
                report += `\n`;
            });
        }
        
        return report;
    }

    analyzeMessage() {
        const text = this.sourceEditor.value.trim();
        if (!text) {
            this.structureAnalysis.innerHTML = '<p>Paste a message to see structural analysis</p>';
            this.segmentAnalysis.innerHTML = '<p>Segment breakdown will appear here</p>';
            return;
        }

        const format = this.getSelectedFormat();
        const analysis = this.performAnalysis(text, format);
        
        this.structureAnalysis.innerHTML = analysis.structure;
        this.segmentAnalysis.innerHTML = analysis.segments;
    }

    performAnalysis(text, format) {
        const isEdifact = format === 'edifact';
        const segmentTerminator = isEdifact ? "'" : '~';
        const elementSeparator = isEdifact ? '+' : '*';
        
        const segments = text.split(segmentTerminator).filter(s => s.trim());
        
        const structure = `
            <div class="analysis-item">
                <strong>Format:</strong> ${isEdifact ? 'UN/EDIFACT' : 'ANSI X12'}<br>
                <strong>Total Segments:</strong> ${segments.length}<br>
                <strong>Message Length:</strong> ${text.length} characters<br>
                <strong>Estimated Type:</strong> ${this.guessMessageType(segments, isEdifact)}
            </div>
        `;
        
        const segmentList = segments.slice(0, 10).map((segment, index) => {
            const elements = segment.split(elementSeparator);
            const segmentTag = elements[0] || 'Unknown';
            return `<div class="segment-item">
                <strong>${segmentTag}:</strong> ${elements.length} elements
                <div class="segment-preview">${segment.substring(0, 50)}${segment.length > 50 ? '...' : ''}</div>
            </div>`;
        }).join('');
        
        const segmentsHtml = `
            ${segmentList}
            ${segments.length > 10 ? `<div class="more-segments">... and ${segments.length - 10} more segments</div>` : ''}
        `;
        
        return {
            structure,
            segments: segmentsHtml
        };
    }

    guessMessageType(segments, isEdifact) {
        if (segments.length === 0) return 'Unknown';
        
        const firstSegment = segments[0];
        
        if (isEdifact) {
            if (firstSegment.includes('INVOIC')) return 'Invoice (INVOIC)';
            if (firstSegment.includes('ORDERS')) return 'Purchase Order (ORDERS)';
            if (firstSegment.includes('DESADV')) return 'Despatch Advice (DESADV)';
            if (firstSegment.startsWith('UNB')) return 'Interchange Header';
        } else {
            if (firstSegment.includes('810')) return 'Invoice (810)';
            if (firstSegment.includes('850')) return 'Purchase Order (850)';
            if (firstSegment.includes('856')) return 'Ship Notice (856)';
            if (firstSegment.startsWith('ISA')) return 'Interchange Header';
        }
        
        return 'Unknown';
    }

    clear() {
        this.sourceEditor.value = '';
        this.targetEditor.value = '';
        this.clearValidationHighlights();
        this.updateStats();
        this.analyzeMessage();
    }

    loadSample() {
        const format = this.getSelectedFormat();
        this.showSampleSelector(format);
    }

    showSampleSelector(format) {
        const samples = this.getSampleMessages(format);
        
        // Create modal dialog for sample selection
        const modal = document.createElement('div');
        modal.className = 'sample-modal';
        modal.innerHTML = `
            <div class="sample-modal-content">
                <div class="sample-modal-header">
                    <h3>📄 Select Sample Message</h3>
                    <button class="sample-modal-close">&times;</button>
                </div>
                <div class="sample-modal-body">
                    ${samples.map((sample, index) => `
                        <div class="sample-option" data-index="${index}">
                            <div class="sample-title">
                                <strong>${sample.title}</strong>
                                <span class="sample-type">${sample.type}</span>
                            </div>
                            <div class="sample-description">${sample.description}</div>
                            <div class="sample-preview">
                                <code>${sample.preview}</code>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        // Add modal styles
        const style = document.createElement('style');
        style.textContent = `
            .sample-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 1000;
            }
            .sample-modal-content {
                background: white;
                border-radius: 12px;
                max-width: 800px;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            }
            .sample-modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px;
                border-bottom: 1px solid #e9ecef;
            }
            .sample-modal-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: #666;
            }
            .sample-modal-body {
                padding: 20px;
            }
            .sample-option {
                border: 1px solid #e9ecef;
                border-radius: 8px;
                padding: 15px;
                margin-bottom: 15px;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            .sample-option:hover {
                border-color: #667eea;
                background: #f8f9ff;
            }
            .sample-title {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
            }
            .sample-type {
                background: #667eea;
                color: white;
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 500;
            }
            .sample-description {
                color: #666;
                font-size: 14px;
                margin-bottom: 10px;
            }
            .sample-preview {
                background: #f8f9fa;
                padding: 10px;
                border-radius: 4px;
                font-family: 'Courier New', monospace;
                font-size: 11px;
                overflow-x: auto;
            }
            .sample-preview code {
                white-space: nowrap;
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(modal);

        // Event handlers
        modal.querySelector('.sample-modal-close').addEventListener('click', () => {
            document.body.removeChild(modal);
            document.head.removeChild(style);
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
                document.head.removeChild(style);
            }
        });

        modal.querySelectorAll('.sample-option').forEach((option, index) => {
            option.addEventListener('click', () => {
                this.sourceEditor.value = samples[index].content;
                this.updateStats();
                this.analyzeMessage();
                document.body.removeChild(modal);
                document.head.removeChild(style);
            });
        });
    }

    getSampleMessages(format) {
        const samples = {
            edifact: [
                {
                    title: "INVOIC - Invoice Message",
                    type: "D.03B",
                    description: "Standard commercial invoice with buyer/seller details and line items",
                    preview: "UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN...",
                    content: `UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN:EAN008'BGM+380+INV001+9'DTM+137:20210301:102'NAD+BY+BUYER123++BUYER COMPANY+BUYER STREET+BUYER CITY++12345+DE'NAD+SE+SELLER456++SELLER COMPANY+SELLER STREET+SELLER CITY++54321+DE'CUX+2:EUR:4'LIN+1++PRODUCT001:IN'IMD+F++:::PRODUCT DESCRIPTION'QTY+47:10:PCE'MOA+203:1000.00'PRI+AAA:100.00:1:EUR'LIN+2++PRODUCT002:IN'IMD+F++:::ANOTHER PRODUCT'QTY+47:5:PCE'MOA+203:250.00'PRI+AAA:50.00:1:EUR'UNS+S'MOA+79:1250.00'MOA+125:187.50'MOA+86:1437.50'TAX+7+VAT+++:::15.00:S'UNT+18+1'UNZ+1+1'`
                },
                {
                    title: "ORDERS - Purchase Order",
                    type: "D.96A",
                    description: "Purchase order message with multiple line items and delivery details",
                    preview: "UNB+UNOC:3+BUYER+SELLER+210301:1000+1'UNH+1+ORDERS:D:96A:UN...",
                    content: `UNB+UNOC:3+BUYER+SELLER+210301:1000+1'UNH+1+ORDERS:D:96A:UN:EAN008'BGM+220+PO001+9'DTM+137:20210301:102'DTM+2:20210315:102'NAD+BY+BUYER123++BUYER COMPANY'NAD+SE+SELLER456++SELLER COMPANY'NAD+DP+DELIVERY789++DELIVERY ADDRESS'LIN+1++ITEM001:IN'QTY+21:100:PCE'DTM+2:20210310:102'PRI+AAA:25.00:1:EUR'LIN+2++ITEM002:IN'QTY+21:50:PCE'DTM+2:20210312:102'PRI+AAA:45.00:1:EUR'UNS+S'CNT+2:2'UNT+14+1'UNZ+1+1'`
                },
                {
                    title: "DESADV - Despatch Advice",
                    type: "D.01B",
                    description: "Shipping notification with package and item details",
                    preview: "UNB+UNOC:3+SHIPPER+RECEIVER+210301:1400+1'UNH+1+DESADV:D:01B:UN...",
                    content: `UNB+UNOC:3+SHIPPER+RECEIVER+210301:1400+1'UNH+1+DESADV:D:01B:UN:EAN008'BGM+351+SHIP001+9'DTM+137:20210301:102'DTM+11:20210302:102'RFF+ON:PO001'NAD+BY+BUYER123++BUYER COMPANY'NAD+DP+DELIVERY789++DELIVERY ADDRESS'NAD+SU+SUPPLIER456++SUPPLIER COMPANY'CPS+1'PAC+1++CT'MEA+AAE+G+KGM:15.5'LIN+1++ITEM001:IN'QTY+12:80:PCE'QTY+21:100:PCE'LIN+2++ITEM002:IN'QTY+12:30:PCE'QTY+21:50:PCE'UNT+15+1'UNZ+1+1'`
                },
                {
                    title: "REMADV - Remittance Advice",
                    type: "D.07A",
                    description: "Payment advice message with invoice references",
                    preview: "UNB+UNOC:3+PAYER+PAYEE+210301:1600+1'UNH+1+REMADV:D:07A:UN...",
                    content: `UNB+UNOC:3+PAYER+PAYEE+210301:1600+1'UNH+1+REMADV:D:07A:UN:EAN008'BGM+481+REM001+9'DTM+137:20210301:102'NAD+PE+PAYEE123++PAYEE COMPANY'NAD+PR+PAYER456++PAYER COMPANY'CUX+2:EUR:4'DOC+380+INV001+++20210215'MOA+52:1437.50'AJT+1+DI'MOA+8:62.50'RFF+PQ:DISCOUNT001'DOC+380+INV002+++20210220'MOA+52:850.00'UNT+12+1'UNZ+1+1'`
                }
            ],
            x12: [
                {
                    title: "810 - Invoice",
                    type: "4010",
                    description: "Standard commercial invoice with detailed line items",
                    preview: "ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER...",
                    content: `ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *210301*1200*U*00401*000000001*0*P*>~GS*IN*SENDER*RECEIVER*20210301*1200*1*X*004010~ST*810*0001~BIG*20210301*INV001***DR~REF*VN*VENDOR123~N1*BT*BUYER COMPANY*92*BUYER123~N3*123 BUYER STREET~N4*BUYER CITY*CA*90210*US~N1*SE*SELLER COMPANY*92*SELLER456~N3*456 SELLER AVENUE~N4*SELLER CITY*NY*10001*US~IT1*1*10*EA*100.00**IN*PRODUCT001*VP*PROD001~PID*F****PRODUCT DESCRIPTION~IT1*2*5*EA*50.00**IN*PRODUCT002*VP*PROD002~PID*F****ANOTHER PRODUCT~TDS*1750*0*0*1750~CAD*****INVOICE TOTAL~SE*16*0001~GE*1*1~IEA*1*000000001~`
                },
                {
                    title: "850 - Purchase Order",
                    type: "4010",
                    description: "Purchase order with multiple line items and shipping details",
                    preview: "ISA*00*          *00*          *ZZ*BUYER          *ZZ*SELLER...",
                    content: `ISA*00*          *00*          *ZZ*BUYER          *ZZ*SELLER         *210301*1000*U*00401*000000001*0*P*>~GS*PO*BUYER*SELLER*20210301*1000*1*X*004010~ST*850*0001~BEG*00*SA*PO001***20210301~REF*DP*DEPT001~DTM*002*20210315~N1*ST*SHIP TO COMPANY*92*SHIPTO123~N3*789 DELIVERY STREET~N4*DELIVERY CITY*TX*75001*US~N1*BT*BILL TO COMPANY*92*BILLTO456~PO1*1*100*EA*25.00**IN*ITEM001*VP*ITM001~PID*F****ITEM DESCRIPTION~PO1*2*50*EA*45.00**IN*ITEM002*VP*ITM002~PID*F****ANOTHER ITEM~CTT*2*150~SE*13*0001~GE*1*1~IEA*1*000000001~`
                },
                {
                    title: "856 - Ship Notice/Manifest",
                    type: "5010",
                    description: "Advanced shipping notice with hierarchical packaging structure",
                    preview: "ISA*00*          *00*          *ZZ*SHIPPER        *ZZ*RECEIVER...",
                    content: `ISA*00*          *00*          *ZZ*SHIPPER        *ZZ*RECEIVER       *210301*1400*^*00501*000000001*0*P*>~GS*SH*SHIPPER*RECEIVER*20210301*1400*1*X*005010~ST*856*0001~BSN*00*SHIP001*20210301*1400~DTM*011*20210302~HL*1**S~TD1*CTN25*1*LB*15.5~TD5*B*2*FEDX***G*GROUND~REF*BM*SHIP001~REF*CN*CONTAINER123~N1*SF*SHIP FROM*92*SHIPPER123~N3*123 SHIPPER ROAD~N4*SHIPPER CITY*CA*90210*US~N1*ST*SHIP TO*92*RECEIVER456~N3*456 RECEIVER BLVD~N4*RECEIVER CITY*NY*10001*US~HL*2*1*O~PRF*PO001***20210301~HL*3*2*P~MAN*GM*CARTON001~HL*4*3*I~LIN**IN*ITEM001~SN1**80*EA~HL*5*3*I~LIN**IN*ITEM002~SN1**30*EA~CTT*5~SE*23*0001~GE*1*1~IEA*1*000000001~`
                },
                {
                    title: "820 - Payment Order/Remittance",
                    type: "5010",
                    description: "Electronic payment with detailed remittance information",
                    preview: "ISA*00*          *00*          *ZZ*PAYER          *ZZ*PAYEE...",
                    content: `ISA*00*          *00*          *ZZ*PAYER          *ZZ*PAYEE          *210301*1600*^*00501*000000001*0*P*>~GS*RA*PAYER*PAYEE*20210301*1600*1*X*005010~ST*820*0001~BPR*C*2287.50*C*ACH*CCP***01*123456789*DA*987654321**01*BANK123*20210302~TRN*1*PAY001*1234567890~REF*EV*ELECTRONIC~DTM*097*20210301~N1*PR*PAYER COMPANY*92*PAYER123~N1*PE*PAYEE COMPANY*92*PAYEE456~ENT*1*IN*INV001*1437.50~RMR*IV*INV001***1437.50~DTM*003*20210215~ADX*1437.50*1437.50~ENT*2*IN*INV002*850.00~RMR*IV*INV002***850.00~DTM*003*20210220~ADX*850.00*850.00~SE*16*0001~GE*1*1~IEA*1*000000001~`
                }
            ],
            'edi-json': [
                {
                    title: "EDIFACT Invoice for JSON Conversion",
                    type: "INVOIC D.03B",
                    description: "Complete invoice message that will be converted to structured JSON",
                    preview: "UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN...",
                    content: `UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN:EAN008'BGM+380+INV001+9'DTM+137:20210301:102'NAD+BY+BUYER123++BUYER COMPANY'NAD+SE+SELLER456++SELLER COMPANY'CUX+2:EUR:4'LIN+1++PRODUCT001:IN'QTY+47:10:PCE'PRI+AAA:100.00:1:EUR'LIN+2++PRODUCT002:IN'QTY+47:5:PCE'PRI+AAA:50.00:1:EUR'UNS+S'MOA+79:1250.00'TAX+7+VAT+++:::15.00:S'UNT+13+1'UNZ+1+1'`
                },
                {
                    title: "X12 Purchase Order for JSON Conversion",
                    type: "850 4010",
                    description: "Purchase order that will be converted to JSON with hierarchical structure",
                    preview: "ISA*00*          *00*          *ZZ*BUYER          *ZZ*SELLER...",
                    content: `ISA*00*          *00*          *ZZ*BUYER          *ZZ*SELLER         *210301*1000*U*00401*000000001*0*P*>~GS*PO*BUYER*SELLER*20210301*1000*1*X*004010~ST*850*0001~BEG*00*SA*PO001***20210301~N1*ST*SHIP TO COMPANY*92*SHIPTO123~PO1*1*100*EA*25.00**IN*ITEM001~PO1*2*50*EA*45.00**IN*ITEM002~CTT*2*150~SE*8*0001~GE*1*1~IEA*1*000000001~`
                },
                {
                    title: "Complex EDIFACT ORDERS for JSON",
                    type: "ORDERS D.96A",
                    description: "Multi-line purchase order with delivery schedules for JSON conversion",
                    preview: "UNB+UNOC:3+BUYER+SELLER+210301:1000+1'UNH+1+ORDERS:D:96A:UN...",
                    content: `UNB+UNOC:3+BUYER+SELLER+210301:1000+1'UNH+1+ORDERS:D:96A:UN:EAN008'BGM+220+PO001+9'DTM+137:20210301:102'NAD+BY+BUYER123++BUYER COMPANY'NAD+SE+SELLER456++SELLER COMPANY'LIN+1++ITEM001:IN'QTY+21:100:PCE'DTM+2:20210310:102'PRI+AAA:25.00:1:EUR'LIN+2++ITEM002:IN'QTY+21:50:PCE'DTM+2:20210312:102'PRI+AAA:45.00:1:EUR'UNS+S'CNT+2:2'UNT+13+1'UNZ+1+1'`
                }
            ],
            'edi-xml': [
                {
                    title: "EDIFACT Invoice for XML Conversion",
                    type: "INVOIC D.03B",
                    description: "Invoice message that will be converted to structured XML format",
                    preview: "UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN...",
                    content: `UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN:EAN008'BGM+380+INV001+9'DTM+137:20210301:102'NAD+BY+BUYER123++BUYER COMPANY'NAD+SE+SELLER456++SELLER COMPANY'CUX+2:EUR:4'LIN+1++PRODUCT001:IN'QTY+47:10:PCE'PRI+AAA:100.00:1:EUR'LIN+2++PRODUCT002:IN'QTY+47:5:PCE'PRI+AAA:50.00:1:EUR'UNS+S'MOA+79:1250.00'TAX+7+VAT+++:::15.00:S'UNT+13+1'UNZ+1+1'`
                },
                {
                    title: "X12 Ship Notice for XML Conversion",
                    type: "856 5010",
                    description: "Hierarchical shipping notice that will be converted to XML with proper nesting",
                    preview: "ISA*00*          *00*          *ZZ*SHIPPER        *ZZ*RECEIVER...",
                    content: `ISA*00*          *00*          *ZZ*SHIPPER        *ZZ*RECEIVER       *210301*1400*^*00501*000000001*0*P*>~GS*SH*SHIPPER*RECEIVER*20210301*1400*1*X*005010~ST*856*0001~BSN*00*SHIP001*20210301*1400~HL*1**S~TD1*CTN25*1*LB*15.5~N1*SF*SHIP FROM*92*SHIPPER123~N1*ST*SHIP TO*92*RECEIVER456~HL*2*1*O~PRF*PO001***20210301~HL*3*2*P~MAN*GM*CARTON001~HL*4*3*I~LIN**IN*ITEM001~SN1**80*EA~CTT*4~SE*14*0001~GE*1*1~IEA*1*000000001~`
                },
                {
                    title: "EDIFACT DESADV for XML Conversion",
                    type: "DESADV D.01B",
                    description: "Despatch advice with packaging details for XML conversion",
                    preview: "UNB+UNOC:3+SHIPPER+RECEIVER+210301:1400+1'UNH+1+DESADV:D:01B:UN...",
                    content: `UNB+UNOC:3+SHIPPER+RECEIVER+210301:1400+1'UNH+1+DESADV:D:01B:UN:EAN008'BGM+351+SHIP001+9'DTM+137:20210301:102'RFF+ON:PO001'NAD+BY+BUYER123++BUYER COMPANY'NAD+SU+SUPPLIER456++SUPPLIER COMPANY'CPS+1'PAC+1++CT'LIN+1++ITEM001:IN'QTY+12:80:PCE'LIN+2++ITEM002:IN'QTY+12:30:PCE'UNT+11+1'UNZ+1+1'`
                }
            ],
            validate: [
                {
                    title: "Valid EDIFACT Invoice",
                    type: "INVOIC D.03B",
                    description: "Well-formed invoice message for validation testing (should pass)",
                    preview: "UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN...",
                    content: `UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN:EAN008'BGM+380+INV001+9'DTM+137:20210301:102'NAD+BY+BUYER123++BUYER COMPANY'NAD+SE+SELLER456++SELLER COMPANY'LIN+1++PRODUCT001:IN'QTY+47:10:PCE'PRI+AAA:100.00:1:EUR'UNT+9+1'UNZ+1+1'`
                },
                {
                    title: "Invalid EDIFACT (Missing UNT)",
                    type: "INVOIC D.03B",
                    description: "Invoice with missing message trailer for validation testing (should fail)",
                    preview: "UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN...",
                    content: `UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'UNH+1+INVOIC:D:03B:UN:EAN008'BGM+380+INV001+9'DTM+137:20210301:102'NAD+BY+BUYER123++BUYER COMPANY'NAD+SE+SELLER456++SELLER COMPANY'UNZ+1+1'`
                },
                {
                    title: "Valid X12 Invoice",
                    type: "810 4010",
                    description: "Well-formed X12 invoice for validation testing (should pass)",
                    preview: "ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER...",
                    content: `ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *210301*1200*U*00401*000000001*0*P*>~GS*IN*SENDER*RECEIVER*20210301*1200*1*X*004010~ST*810*0001~BIG*20210301*INV001~N1*BT*BUYER COMPANY~N1*SE*SELLER COMPANY~IT1*1*10*EA*100.00**IN*PRODUCT001~SE*7*0001~GE*1*1~IEA*1*000000001~`
                },
                {
                    title: "Invalid X12 (Wrong Element Count)",
                    type: "810 4010",
                    description: "X12 invoice with incorrect ISA element count for validation testing (should fail)",
                    preview: "ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER...",
                    content: `ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *210301*1200*U*00401*000000001*0*P~GS*IN*SENDER*RECEIVER*20210301*1200*1*X*004010~ST*810*0001~BIG*20210301*INV001~SE*4*0001~GE*1*1~IEA*1*000000001~`
                },
                {
                    title: "HIPAA X12 837P (Healthcare)",
                    type: "837P 5010",
                    description: "Healthcare claim for HIPAA validation testing",
                    preview: "ISA*00*          *00*          *ZZ*SUBMITTER      *ZZ*RECEIVER...",
                    content: `ISA*00*          *00*          *ZZ*SUBMITTER      *ZZ*RECEIVER       *210301*1200*^*00501*000000001*1*P*>~GS*HC*SUBMITTER*RECEIVER*20210301*1200*1*X*005010X222A1~ST*837*0001*005010X222A1~BHT*0019*00*BATCH001*20210301*1200*CH~NM1*41*2*SUBMITTER COMPANY*****46*SUBID123~PER*IC*CONTACT NAME*TE*5551234567~NM1*40*2*RECEIVER COMPANY*****46*RECID456~HL*1**20*1~NM1*85*2*BILLING PROVIDER*****XX*1234567890~N3*123 PROVIDER STREET~N4*PROVIDER CITY*CA*90210~REF*EI*123456789~HL*2*1*22*0~SBR*P*18*GROUP123**CI****BL~NM1*IL*1*PATIENT*JOHN****MI*PATID789~N3*456 PATIENT ROAD~N4*PATIENT CITY*CA*90211~DMG*D8*19800101*M~NM1*PR*2*INSURANCE COMPANY*****PI*INSID123~CLM*CLAIM001*100***11:B:1*Y*A*Y*I~DTP*431*D8*20210301~HI*BK:Z1234~LX*1~SV1*HC:99213*75***1***1~DTP*472*D8*20210301~SE*24*0001~GE*1*1~IEA*1*000000001~`
                }
            ]
        };

        return samples[format] || samples.edifact;
    }

    copyToClipboard() {
        const text = this.targetEditor.value;
        if (!text) {
            alert('Nothing to copy. Please convert a message first.');
            return;
        }
        
        navigator.clipboard.writeText(text).then(() => {
            this.showCopySuccess();
        }).catch(() => {
            // Fallback for older browsers
            this.targetEditor.select();
            document.execCommand('copy');
            this.showCopySuccess();
        });
    }

    showConversionSuccess() {
        this.convertBtn.textContent = '✅ Converted!';
        this.convertBtn.style.background = '#28a745';
        
        setTimeout(() => {
            // Get the correct button text based on current format instead of using stored originalText
            const format = this.getSelectedFormat();
            this.convertBtn.textContent = format === 'validate' ? '🔍 Validate' : '🔄 Convert';
            this.convertBtn.style.background = '';
        }, 2000);
    }

    showCopySuccess() {
        const originalText = this.copyBtn.textContent;
        this.copyBtn.textContent = '✅ Copied!';
        this.copyBtn.style.background = '#28a745';
        this.copyBtn.style.color = 'white';
        
        setTimeout(() => {
            this.copyBtn.textContent = originalText;
            this.copyBtn.style.background = '';
            this.copyBtn.style.color = '';
        }, 2000);
    }

    downloadFile() {
        const text = this.targetEditor.value;
        if (!text) {
            alert('Nothing to download. Please convert a message first.');
            return;
        }
        
        const format = this.getSelectedFormat();
        let filename, mimeType;
        
        if (format === 'edi-json') {
            filename = 'edi-message.json';
            mimeType = 'application/json';
        } else if (format === 'edi-xml') {
            filename = 'edi-message.xml';
            mimeType = 'application/xml';
        } else {
            return; // Should not happen
        }
        
        const blob = new Blob([text], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showDownloadSuccess();
    }

    showDownloadSuccess() {
        const originalText = this.downloadBtn.textContent;
        this.downloadBtn.textContent = '✅ Downloaded!';
        this.downloadBtn.style.background = '#28a745';
        this.downloadBtn.style.color = 'white';
        
        setTimeout(() => {
            this.downloadBtn.textContent = originalText;
            this.downloadBtn.style.background = '';
            this.downloadBtn.style.color = '';
        }, 2000);
    }

    // ===== EDI FIELD MAPPER FUNCTIONALITY =====
    
    initializeDragAndDrop() {
        // Set up drag and drop event listeners for the mapper
        document.addEventListener('dragstart', (e) => this.handleDragStart(e));
        document.addEventListener('dragover', (e) => this.handleDragOver(e));
        document.addEventListener('drop', (e) => this.handleDrop(e));
        document.addEventListener('dragend', (e) => this.handleDragEnd(e));
    }
    
    parseEdiFields() {
        const sourceText = this.sourceEditor.value.trim();
        if (!sourceText) {
            alert('Please enter an EDI message to parse fields.');
            return;
        }
        
        try {
            this.parsedFields = this.extractEdiFields(sourceText);
            this.displayParsedFields();
            this.updateFieldCount();
            
            // Show success message in target editor
            this.targetEditor.value = `EDI Fields Parsed Successfully!\n\nFound ${this.parsedFields.length} fields.\n\nDrag fields from the left panel to business terms on the right to create mappings.\n\nUse the export buttons to save your mappings as CSV or JSON.`;
            this.updateStats();
        } catch (error) {
            alert(`Error parsing EDI fields: ${error.message}`);
        }
    }
    
    extractEdiFields(ediText) {
        const fields = [];
        let segmentNumber = 0;
        
        // Detect EDI format
        const isEdifact = ediText.includes("'") || ediText.includes('+');
        const segmentTerminator = isEdifact ? "'" : '~';
        const elementSeparator = isEdifact ? '+' : '*';
        const componentSeparator = isEdifact ? ':' : '>';
        
        // Split into segments
        const segments = ediText.split(segmentTerminator).filter(seg => seg.trim());
        
        segments.forEach((segment, segIndex) => {
            segment = segment.trim();
            if (!segment) return;
            
            // Split segment into elements
            const elements = segment.split(elementSeparator);
            const segmentTag = elements[0];
            
            elements.forEach((element, elemIndex) => {
                if (elemIndex === 0) return; // Skip segment tag
                
                // Handle composite elements
                if (element.includes(componentSeparator)) {
                    const components = element.split(componentSeparator);
                    components.forEach((component, compIndex) => {
                        if (component.trim()) {
                            fields.push({
                                id: `${segmentTag}_${elemIndex}_${compIndex}`,
                                segment: segmentTag,
                                position: `${elemIndex}.${compIndex}`,
                                value: component.trim(),
                                type: this.detectFieldType(component.trim()),
                                segmentIndex: segIndex,
                                elementIndex: elemIndex,
                                componentIndex: compIndex
                            });
                        }
                    });
                } else if (element.trim()) {
                    fields.push({
                        id: `${segmentTag}_${elemIndex}`,
                        segment: segmentTag,
                        position: elemIndex.toString(),
                        value: element.trim(),
                        type: this.detectFieldType(element.trim()),
                        segmentIndex: segIndex,
                        elementIndex: elemIndex,
                        componentIndex: null
                    });
                }
            });
        });
        
        return fields;
    }
    
    detectFieldType(value) {
        // Simple type detection
        if (/^\d{8}$/.test(value)) return 'date';
        if (/^\d{6}$/.test(value)) return 'time';
        if (/^\d+(\.\d+)?$/.test(value)) return 'number';
        if (/^[A-Z]{2,3}$/.test(value)) return 'code';
        if (value.length > 50) return 'description';
        return 'text';
    }
    
    displayParsedFields() {
        const container = this.ediFieldsList;
        
        if (this.parsedFields.length === 0) {
            container.innerHTML = '<p class="placeholder-text">No fields found in EDI message</p>';
            return;
        }
        
        container.innerHTML = '';
        
        this.parsedFields.forEach(field => {
            const fieldElement = document.createElement('div');
            fieldElement.className = 'edi-field';
            fieldElement.draggable = true;
            fieldElement.dataset.fieldId = field.id;
            
            fieldElement.innerHTML = `
                <div class="field-info">
                    <span class="field-segment">${field.segment}</span>
                    <span class="field-position">Pos: ${field.position}</span>
                </div>
                <div class="field-value" title="${field.value}">${this.truncateValue(field.value, 40)}</div>
            `;
            
            container.appendChild(fieldElement);
        });
    }
    
    truncateValue(value, maxLength) {
        return value.length > maxLength ? value.substring(0, maxLength) + '...' : value;
    }
    
    updateFieldCount() {
        this.ediFieldCount.textContent = `${this.parsedFields.length} fields detected`;
    }
    
    updateMappingCount() {
        this.mappingCount.textContent = `${this.fieldMappings.size} mappings`;
    }
    
    handleDragStart(e) {
        if (!e.target.classList.contains('edi-field')) return;
        
        const fieldId = e.target.dataset.fieldId;
        this.draggedField = this.parsedFields.find(f => f.id === fieldId);
        
        e.target.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', fieldId);
    }
    
    handleDragOver(e) {
        if (!this.draggedField) return;
        
        const dropZone = e.target.closest('.drop-zone');
        if (dropZone) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            dropZone.classList.add('drag-over');
        }
    }
    
    handleDrop(e) {
        const dropZone = e.target.closest('.drop-zone');
        if (!dropZone || !this.draggedField) return;
        
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        
        const businessTerm = dropZone.dataset.businessTerm;
        this.createMapping(businessTerm, this.draggedField);
    }
    
    handleDragEnd(e) {
        if (e.target.classList.contains('edi-field')) {
            e.target.classList.remove('dragging');
        }
        
        // Remove drag-over class from all drop zones
        document.querySelectorAll('.drop-zone.drag-over').forEach(zone => {
            zone.classList.remove('drag-over');
        });
        
        this.draggedField = null;
    }
    
    createMapping(businessTerm, field) {
        this.fieldMappings.set(businessTerm, field);
        this.updateDropZone(businessTerm, field);
        this.updateMappingCount();
        this.updateMappingPreview();
    }
    
    updateDropZone(businessTerm, field) {
        const dropZone = document.querySelector(`[data-business-term="${businessTerm}"]`);
        if (!dropZone) return;
        
        dropZone.classList.add('has-mapping');
        dropZone.innerHTML = `
            <div class="mapped-field">
                <div class="mapped-field-info">
                    <div class="mapped-segment">${field.segment}[${field.position}]</div>
                    <div class="mapped-value">${this.truncateValue(field.value, 30)}</div>
                </div>
                <button class="remove-mapping" onclick="window.ediPlayground.removeMapping('${businessTerm}')" title="Remove mapping">×</button>
            </div>
        `;
    }
    
    removeMapping(businessTerm) {
        this.fieldMappings.delete(businessTerm);
        
        const dropZone = document.querySelector(`[data-business-term="${businessTerm}"]`);
        if (dropZone) {
            dropZone.classList.remove('has-mapping');
            dropZone.innerHTML = 'Drop EDI field here';
        }
        
        this.updateMappingCount();
        this.updateMappingPreview();
    }
    
    updateMappingPreview() {
        const preview = this.mappingPreview;
        
        if (this.fieldMappings.size === 0) {
            preview.innerHTML = '<p class="placeholder-text">Create field mappings to see preview</p>';
            return;
        }
        
        let tableHtml = `
            <table class="mapping-table">
                <thead>
                    <tr>
                        <th>Business Term</th>
                        <th>EDI Field</th>
                        <th>Position</th>
                        <th>Value</th>
                        <th>Type</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        for (const [businessTerm, field] of this.fieldMappings) {
            const termLabel = this.getBusinessTermLabel(businessTerm);
            tableHtml += `
                <tr>
                    <td>${termLabel}</td>
                    <td><span class="segment-code">${field.segment}</span></td>
                    <td>${field.position}</td>
                    <td>${this.truncateValue(field.value, 25)}</td>
                    <td>${field.type}</td>
                </tr>
            `;
        }
        
        tableHtml += '</tbody></table>';
        preview.innerHTML = tableHtml;
    }
    
    getBusinessTermLabel(businessTerm) {
        const termElement = document.querySelector(`[data-term="${businessTerm}"] .term-label`);
        return termElement ? termElement.textContent : businessTerm;
    }
    
    loadTemplate() {
        const template = this.templateSelect.value;
        if (!template) return;
        
        this.clearAllMappings();
        
        // Load predefined templates
        const templates = this.getTemplateDefinitions();
        const templateData = templates[template];
        
        if (templateData && this.parsedFields.length > 0) {
            this.applyTemplate(templateData);
        }
    }
    
    getTemplateDefinitions() {
        return {
            invoice: {
                document_number: ['BGM', 'BIG', 'REF'],
                document_date: ['DTM'],
                buyer_name: ['NAD', 'N1'],
                seller_name: ['NAD', 'N1'],
                total_amount: ['MOA', 'AMT'],
                currency: ['CUX', 'CUR'],
                line_number: ['LIN', 'IT1'],
                product_code: ['PIA', 'PID'],
                quantity: ['QTY', 'QTY'],
                unit_price: ['PRI', 'CTP']
            },
            order: {
                document_number: ['BGM', 'BEG', 'REF'],
                document_date: ['DTM'],
                buyer_name: ['NAD', 'N1'],
                seller_name: ['NAD', 'N1'],
                line_number: ['LIN', 'PO1'],
                product_code: ['PIA', 'PID'],
                quantity: ['QTY', 'QTY'],
                unit_price: ['PRI', 'CTP']
            },
            shipping: {
                document_number: ['BGM', 'BSN', 'REF'],
                document_date: ['DTM'],
                buyer_name: ['NAD', 'N1'],
                seller_name: ['NAD', 'N1'],
                line_number: ['LIN', 'HL'],
                product_code: ['PIA', 'LIN'],
                quantity: ['QTY', 'SN1']
            }
        };
    }
    
    applyTemplate(templateData) {
        for (const [businessTerm, segmentCodes] of Object.entries(templateData)) {
            // Find first matching field for this business term
            const matchingField = this.parsedFields.find(field => 
                segmentCodes.includes(field.segment)
            );
            
            if (matchingField) {
                this.createMapping(businessTerm, matchingField);
            }
        }
    }
    
    clearAllMappings() {
        this.fieldMappings.clear();
        
        // Reset all drop zones
        document.querySelectorAll('.drop-zone').forEach(zone => {
            zone.classList.remove('has-mapping');
            zone.innerHTML = 'Drop EDI field here';
        });
        
        this.updateMappingCount();
        this.updateMappingPreview();
    }
    
    exportMapping() {
        if (this.fieldMappings.size === 0) {
            alert('No mappings to export. Create some field mappings first.');
            return;
        }
        
        const mappingData = {
            timestamp: new Date().toISOString(),
            template: this.templateSelect.value || 'custom',
            mappings: {}
        };
        
        for (const [businessTerm, field] of this.fieldMappings) {
            mappingData.mappings[businessTerm] = {
                businessTerm: this.getBusinessTermLabel(businessTerm),
                ediField: {
                    segment: field.segment,
                    position: field.position,
                    value: field.value,
                    type: field.type
                }
            };
        }
        
        const jsonString = JSON.stringify(mappingData, null, 2);
        this.downloadData(jsonString, 'edi-field-mapping.json', 'application/json');
    }
    
    exportToCsv() {
        if (this.fieldMappings.size === 0) {
            alert('No mappings to export. Create some field mappings first.');
            return;
        }
        
        let csvContent = 'Business Term,EDI Segment,Position,Value,Type\n';
        
        for (const [businessTerm, field] of this.fieldMappings) {
            const termLabel = this.getBusinessTermLabel(businessTerm);
            const escapedValue = `"${field.value.replace(/"/g, '""')}"`;
            csvContent += `"${termLabel}","${field.segment}","${field.position}",${escapedValue},"${field.type}"\n`;
        }
        
        this.downloadData(csvContent, 'edi-field-mapping.csv', 'text/csv');
    }
    
    exportToJson() {
        if (this.fieldMappings.size === 0) {
            alert('No mappings to export. Create some field mappings first.');
            return;
        }
        
        const jsonData = {};
        
        for (const [businessTerm, field] of this.fieldMappings) {
            const termLabel = this.getBusinessTermLabel(businessTerm);
            jsonData[termLabel] = field.value;
        }
        
        const jsonString = JSON.stringify(jsonData, null, 2);
        this.downloadData(jsonString, 'edi-mapped-data.json', 'application/json');
    }
    
    exportToXml() {
        if (this.fieldMappings.size === 0) {
            alert('No mappings to export. Create some field mappings first.');
            return;
        }
        
        // Create XML structure
        let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n';
        xmlContent += '<edi-mapping>\n';
        xmlContent += `  <metadata>\n`;
        xmlContent += `    <timestamp>${new Date().toISOString()}</timestamp>\n`;
        xmlContent += `    <template>${this.templateSelect.value || 'custom'}</template>\n`;
        xmlContent += `    <total-mappings>${this.fieldMappings.size}</total-mappings>\n`;
        xmlContent += `  </metadata>\n`;
        xmlContent += '  <business-data>\n';
        
        // Group mappings by category for better XML structure
        const categories = {
            'document': ['invoice_number', 'invoice_date', 'due_date', 'purchase_order', 'document_type'],
            'party': ['buyer_name', 'buyer_address', 'seller_name', 'seller_address', 'ship_to_name', 'ship_to_address'],
            'financial': ['total_amount', 'tax_amount', 'currency', 'payment_terms'],
            'line_items': ['item_number', 'description', 'quantity', 'unit_price']
        };
        
        for (const [categoryName, termIds] of Object.entries(categories)) {
            const categoryMappings = [];
            
            for (const [businessTerm, field] of this.fieldMappings) {
                if (termIds.includes(businessTerm)) {
                    categoryMappings.push({ businessTerm, field });
                }
            }
            
            if (categoryMappings.length > 0) {
                xmlContent += `    <${categoryName.replace('_', '-')}>\n`;
                
                for (const { businessTerm, field } of categoryMappings) {
                    const termLabel = this.getBusinessTermLabel(businessTerm);
                    const xmlTagName = businessTerm.replace(/_/g, '-');
                    const escapedValue = this.escapeXml(field.value);
                    
                    xmlContent += `      <${xmlTagName}>\n`;
                    xmlContent += `        <value>${escapedValue}</value>\n`;
                    xmlContent += `        <edi-source>\n`;
                    xmlContent += `          <segment>${field.segment}</segment>\n`;
                    xmlContent += `          <position>${field.position}</position>\n`;
                    xmlContent += `          <type>${field.type}</type>\n`;
                    xmlContent += `        </edi-source>\n`;
                    xmlContent += `      </${xmlTagName}>\n`;
                }
                
                xmlContent += `    </${categoryName.replace('_', '-')}>\n`;
            }
        }
        
        // Add any unmapped fields to a general section
        const mappedTerms = new Set();
        for (const termIds of Object.values(categories)) {
            termIds.forEach(id => mappedTerms.add(id));
        }
        
        const otherMappings = [];
        for (const [businessTerm, field] of this.fieldMappings) {
            if (!mappedTerms.has(businessTerm)) {
                otherMappings.push({ businessTerm, field });
            }
        }
        
        if (otherMappings.length > 0) {
            xmlContent += '    <other>\n';
            
            for (const { businessTerm, field } of otherMappings) {
                const termLabel = this.getBusinessTermLabel(businessTerm);
                const xmlTagName = businessTerm.replace(/_/g, '-');
                const escapedValue = this.escapeXml(field.value);
                
                xmlContent += `      <${xmlTagName}>\n`;
                xmlContent += `        <value>${escapedValue}</value>\n`;
                xmlContent += `        <edi-source>\n`;
                xmlContent += `          <segment>${field.segment}</segment>\n`;
                xmlContent += `          <position>${field.position}</position>\n`;
                xmlContent += `          <type>${field.type}</type>\n`;
                xmlContent += `        </edi-source>\n`;
                xmlContent += `      </${xmlTagName}>\n`;
            }
            
            xmlContent += '    </other>\n';
        }
        
        xmlContent += '  </business-data>\n';
        xmlContent += '</edi-mapping>\n';
        
        this.downloadData(xmlContent, 'edi-mapped-data.xml', 'application/xml');
    }
    
    escapeXml(text) {
        if (typeof text !== 'string') {
            text = String(text);
        }
        
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }
    
    downloadData(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        // Show success message
        const originalText = this.exportMappingBtn.textContent;
        this.exportMappingBtn.textContent = '✅ Exported!';
        this.exportMappingBtn.style.background = '#28a745';
        this.exportMappingBtn.style.color = 'white';
        
        setTimeout(() => {
            this.exportMappingBtn.textContent = originalText;
            this.exportMappingBtn.style.background = '';
            this.exportMappingBtn.style.color = '';
        }, 2000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.ediPlayground = new EDIPlayground();
});

// Add some additional CSS for analysis items
const additionalStyles = `
<style>
.segment-item {
    margin-bottom: 10px;
    padding: 8px;
    background: white;
    border-radius: 4px;
    border-left: 3px solid #667eea;
}

.segment-preview {
    font-size: 11px;
    color: #666;
    margin-top: 4px;
    font-family: 'Courier New', monospace;
}

.more-segments {
    text-align: center;
    color: #666;
    font-style: italic;
    margin-top: 10px;
}

.analysis-item {
    line-height: 1.6;
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', additionalStyles);