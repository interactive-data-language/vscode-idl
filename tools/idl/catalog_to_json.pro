compile_opt idl2

; Intermediate catalog snapshots live in the repository's ignored tmp folder.
repoRoot = file_dirname(file_dirname(file_dirname(routine_filepath())))
outDir = repoRoot + path_sep() + 'tmp'

; source map
sourceMap = getSourceMap()

; source maps to skip
skipSourceMaps = getSkipSourceMaps()

; Only extract modules assigned to this running version of IDL.
configFile = repoRoot + path_sep() + 'docs-parser.config.json'
config = json_parse(configFile)
installations = config['installations']
modules = config['modules']
selectedModules = orderedhash()
files = list()
foreach moduleName, modules.keys() do begin
  selection = modules[moduleName]
  if ~selection.hasKey('subsystem') then message, 'Missing help subsystem for module: ' + moduleName
  installationName = selection['installation']
  if ~installations.hasKey(installationName) then message, 'Unknown installation: ' + installationName
  installation = installations[installationName]
  if strlowcase(file_expand_path(installation['idlDir'])) ne strlowcase(file_expand_path(!dir)) then continue

  catalogFile = !dir + path_sep() + selection['catalog']
  if ~file_test(catalogFile, /regular) then message, 'Configured catalog does not exist: ' + catalogFile
  subsystemDir = strjoin([!dir, 'help', 'online_help', 'Subsystems', selection['subsystem']], path_sep())
  if ~file_test(subsystemDir, /directory) then message, 'Configured HTML subsystem does not exist: ' + subsystemDir
  baseFile = file_basename(catalogFile)
  if ~sourceMap.hasKey(baseFile) then message, 'Unknown catalog source: ' + baseFile
  if sourceMap[baseFile] ne moduleName then message, 'Catalog does not match module: ' + moduleName
  if skipSourceMaps.hasKey(baseFile) then message, 'Configured catalog is currently unsupported: ' + baseFile
  files.add, catalogFile
  selectedModules[moduleName] = selection
endforeach
if files.length eq 0 then message, 'No catalogs are assigned to this IDL installation in docs-parser.config.json'

; track all of the names
allNames = orderedhash(/fold_case)

;+ internal procedures
internalPro = routine_info(/system)
internalProHash = hash(/fold_case)
for i = 0, n_elements(internalPro) - 1 do internalProHash[internalPro[i]] = !true

;+ internal functions
internalFunc = routine_info(/system, /functions)
internalFuncHash = hash(/fold_case)
for i = 0, n_elements(internalFunc) - 1 do internalFuncHash[internalFunc[i]] = !true

; DO NOT USE THIS LOGIC - not correct for IDL 8.8.2 and ENVI 5.6.2
; check if we have envi and idl, need to skip IDL if that is the case
; if max(files.endswith('envi_catalog.xml')) then begin
; idxKeep = where(~files.endsWith('idl_catalog.xml'), countKeep)
; if (countKeep eq 0) then begin
; message, 'Problem with logic somewhere'
; endif
; files = files[idxKeep]
; endif

; A manual refresh must not reuse XML parsed by an earlier run.
parsedFiles = orderedhash()

; track number of processed items
nProcessed = 0

; initialize all of our items
allItems = list()

; add a few manual items that are missing from the XML files
if selectedModules.hasKey('idl') then allItems.add, hash('name', 'CLI_Progress::Initialize', 'link', 'CLI_Progress.htm#Initialize', 'type', 'pm', 'source', 'idl')

; type overrides for routine types
typeOverride = getTypeOverrides()

; overrides for names
nameOverride = getNameOverrides()

; process each file
foreach file, files do begin
  ; Catalogs contain references to other modules; do not deduplicate across them.
  allNames = orderedhash(/fold_case)
  ;+ base file
  baseFile = file_basename(file)

  ; skip source maps
  if skipSourceMaps.hasKey(baseFile) then continue

  ; did we parse the file already?
  if ~parsedFiles.hasKey(file) then begin
    print, 'Parsing XML: ' + file
    parsedFiles[file] = xml_parse(file)
  endif

  ; extract the useful information
  parsed = parsedFiles[file]

  ; get the catalog
  catalog = parsed['CATALOG']

  ; get internal source
  source = sourceMap[baseFile]

  ; flag if we should check internal routine or not
  checkInternal = baseFile eq 'idl_catalog.xml'

  ; process the catalogs of routines into something much more useful
  foreach mainKey, ['SYSVAR', 'ROUTINE', 'CLASS'] do begin
    ; skip if we don't have the key
    if ~catalog.hasKey(mainKey) then continue

    ; process each item we have
    foreach item, catalog[mainKey], idx do begin
      lastCount = allItems.length

      ; extract items from our catalog entry
      catalog_to_json_extract_items, mainKey, item, nProcessed, allItems, allNames, tooltips, catalog_source = source

      ; skip if nothing new
      if (allItems.length eq lastCount) then continue

      ; check all new features
      foreach newItem, allItems[lastCount : -1] do begin
        if (checkInternal) then begin
          case (!true) of
            internalProHash.hasKey(newItem['name']): newItem['source'] = 'internal'
            internalFuncHash.hasKey(newItem['name']): newItem['source'] = 'internal'
            else: newItem['source'] = source
          endcase
        endif else begin
          newItem['source'] = source
        endelse
      endforeach
    endforeach
  endforeach
endforeach

; map file links to files on disk some
print, 'Finding matching files for routine help'
folder = strjoin([!dir, 'help', 'online_help', 'Subsystems'], path_sep())
htmls = file_search(strjoin([!dir, 'help', 'online_help', 'Subsystems'], path_sep()), '*.htm*', count = nFiles)

; track files to skip
skipTheseFiles = getSkipTheseFiles()

; track base names to skip
skipTheseBases = getSkipTheseBases()

; fix HTML files being incorrect (at least is wrong with ENVI)
; key is routine name, space, then routine type
fileOverrides = getFileOverrides()

; map to fix files
fileFixMap = getFileFixMap()

; create a map for the HTML file names
map = orderedhash()

if (nFiles eq 0) then message, 'No files found'

; process all of our files
foreach file, htmls do begin
  ; get the base name
  base = file_basename(file)

  ; skip files in an obsolete folder
  ; if strlowcase(file_basename(file_dirname(file))) eq 'obsolete' then continue

  ; check if we need to skip
  if skipTheseBases.hasKey(base) then continue

  ; get relative path
  usePath = (file.replace(folder, '')).replace('\', '/')

  ;+
  ; Skip anything in sarscape for now
  ;-
  if usePath.startsWith('/sarscape') then continue
  if usePath.startsWith('/sar_essentials') then continue

  ; check if we need to skip if
  if skipTheseFiles.hasKey(usePath) then continue

  ; check if we have a problem
  if map.hasKey(base) then begin
    print, 'Duplicate HTML file detected, please resolve or verify that we can ignore it'
    print, usePath
    print, map[base]
    print, base
  endif else begin
    map[base] = (file.replace(folder, '')).replace('\', '/')
  endelse
endforeach

; populate auto-override with text to add to type override function
autoOverride = list()

; flag to stop if missing types
typeStahp = !false

; filter duplicate entries by name and type
processed = orderedhash(/fold_case)

; track items to save
saveItems = list()

; map all of the links for our items to the relative files on disk
foreach item, allItems do begin
  ; get item name
  itemName = item['name']

  ; validate we have source captured
  if ~item.hasKey('source') then message, 'Houston, we have a problem'

  ; check for type override
  if typeOverride.hasKey(itemName) then begin
    ; special case for window which points to the wrong file
    if ~(item['link'] eq 'WINDOW_Procedure.htm') then item['type'] = typeOverride[itemName]
  endif

  ; check for name override
  if nameOverride.hasKey(itemName) then begin
    itemName = nameOverride[itemName]
    item['name'] = itemName
  endif

  ; get duplicate name
  dupName = item['name'] + ' ' + item['type']

  ; validate type
  if ~item.hasKey('type') || item['type'] eq 'populate' then begin
    autoOverride.add, 'typeOverride["' + itemName + '"] = "populate"'
    print, 'Missing type for construct "' + itemName + '", see "autoOverride" with text to copy/paste into type override function'
    typeStahp = !true
  endif

  ; check display name problems
  if (itemName.startsWith('envi') or itemName.startsWith('idl')) and ~nameOverride.hasKey(itemName) then begin
    print, 'Potential name override required for: "' + itemName + '"'
  endif

  ; get the docs file we need
  origfile = getFileFromLink(item['link'])

  ; check if we need to map the file name
  if fileFixMap.hasKey(origfile) then file = fileFixMap[origfile] else file = origfile

  ; check if we have an override for our file
  if fileOverrides.hasKey(dupName) then file = fileOverrides[dupName]

  ; map our file
  if map.hasKey(file) then begin
    item['link'] = map[file] + item['link'].replace(origfile, '')
  endif else begin
    message, 'Missing file for item "' + item['name'] + '"'
  endelse

  ; Ignore cross-references that belong to another help subsystem.
  moduleName = item['source'] eq 'internal' ? 'idl' : item['source']
  selection = selectedModules[moduleName]
  if ~item['link'].startsWith('/' + selection['subsystem'] + '/') then continue
  processedName = moduleName + ':' + dupName
  if processed.hasKey(processedName) then continue
  processed[processedName] = !true

  ; check if we have properties
  if item.hasKey('properties') then begin
    ; get the docs file we need
    origfile = getFileFromLink(item['properties'])

    ; check if we need to map the file name
    if fileFixMap.hasKey(origfile) then file = fileFixMap[origfile] else file = origfile

    ; map our file
    if map.hasKey(file) then begin
      item['properties'] = map[file] + item['properties'].replace(origfile, '')
    endif else begin
      message, 'Missing file for properties for item "' + item['name'] + '"'
    endelse
  endif

  ; save item
  saveItems.add, item
endforeach

; stop if types are not perfect
if typeStahp then message, 'Missing types detected, see above for details and please correct'

; Write selected modules only; snapshots from other installations are untouched.
print, 'Exporting to disk'
file_mkdir, outDir
foreach moduleName, selectedModules.keys() do begin
  moduleItems = list()
  foreach item, saveItems do begin
    source = item['source']
    if (source eq moduleName) || ((moduleName eq 'idl') && (source eq 'internal')) then moduleItems.add, item
  endforeach
  selection = selectedModules[moduleName]
  snapshot = hash('version', 1, 'module', moduleName, 'installation', selection['installation'], $
    'idlDir', !dir, 'catalog', selection['catalog'], 'subsystem', selection['subsystem'], 'routines', moduleItems)
  outputFile = outDir + path_sep() + 'routines-' + moduleName + '.json'
  openw, lun, outputFile, /get_lun
  printf, lun, json_serialize(snapshot)
  free_lun, lun
  print, 'Saved: ' + outputFile
endforeach

end
