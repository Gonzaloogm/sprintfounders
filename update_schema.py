import re

with open("frontend/app/workspace/[id]/page.tsx", "r") as f:
    content = f.read()

old_schema = """            // Case 2: it has a .tables array
            else if (schema.tables?.length > 0) {
                lines.push('```sql');
                schema.tables.forEach((table: any) => {
                const tableName = table.table_name ?? table.name ?? '';
                const desc = table.description ?? table.purpose ?? '';
                if (desc) lines.push(`-- ${desc}`);
                lines.push(`CREATE TABLE ${tableName} (`);
                
                const cols = table.columns ?? table.fields ?? [];
                cols.forEach((col: any, i: number) => {
                    const colName = col.column_name ?? col.name ?? `col_${i}`;
                    const dataType = col.data_type ?? col.type ?? 'TEXT';
                    const isPK = col.is_primary_key ?? col.primary_key ?? false;
                    const isFK = col.is_foreign_key ?? col.foreign_key ?? false;
                    const refs = col.references ?? col.references_table ?? '';
                    const notNull = col.not_null ?? col.required ?? false;
                    const comma = i < cols.length - 1 ? ',' : '';
                    
                    let colDef = `  ${colName} ${dataType}`;
                    if (isPK) colDef += ' PRIMARY KEY';
                    if (isFK && refs) colDef += ` REFERENCES ${refs}`;
                    if (notNull && !isPK) colDef += ' NOT NULL';
                    lines.push(colDef + comma);
                });
                
                lines.push(');\\n');
                });
                lines.push('```\\n');
            }"""

new_schema = """            // Case 2: it has a .tables array
            else if (schema.tables?.length > 0) {
                schema.tables.forEach((table: any) => {
                const tableName = table.table_name ?? table.name ?? 'Unknown Table';
                const desc = table.description ?? table.purpose ?? '';
                
                lines.push(`### ${tableName}`);
                if (desc) lines.push(`${desc}\\n`);
                
                lines.push('| Name | Type | Description | Primary/Foreign Key |');
                lines.push('|---|---|---|---|');
                
                const cols = table.columns ?? table.fields ?? [];
                cols.forEach((col: any) => {
                    const colName = col.column_name ?? col.name ?? 'unknown_col';
                    const dataType = col.data_type ?? col.type ?? 'TEXT';
                    const colDesc = col.description ?? col.purpose ?? '';
                    const isPK = col.is_primary_key ?? col.primary_key ?? false;
                    const isFK = col.is_foreign_key ?? col.foreign_key ?? false;
                    const refs = col.references ?? col.references_table ?? '';
                    
                    let keyStr = '';
                    if (isPK && isFK) keyStr = 'PK, FK';
                    else if (isPK) keyStr = 'PK';
                    else if (isFK) keyStr = `FK (${refs})`;
                    
                    lines.push(`| \`${colName}\` | \`${dataType}\` | ${colDesc} | ${keyStr} |`);
                });
                
                lines.push(''); // blank line after table
                });
            }"""

if old_schema in content:
    content = content.replace(old_schema, new_schema)
    with open("frontend/app/workspace/[id]/page.tsx", "w") as f:
        f.write(content)
    print("Schema updated.")
else:
    print("WARNING: old_schema not found")
