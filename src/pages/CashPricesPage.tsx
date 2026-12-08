import { useEffect, useState } from "react";
import {
  Box,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import { subscribeToCashPriceList } from "../lib/cashPrices";
import { formatPrice } from "../lib/format";
import type { MainLabPriceItem } from "../types";

export default function CashPricesPage() {
  const [items, setItems] = useState<MainLabPriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(100);

  useEffect(() => {
    const unsubscribe = subscribeToCashPriceList((data) => {
      setItems(data);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const sortedItems = [...items].sort((a, b) => a.id_number - b.id_number);
  const pagedItems = sortedItems.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );
  const columnCount = 4;
  const columnSize = Math.ceil(pagedItems.length / columnCount) || 1;
  const itemColumns = Array.from({ length: columnCount }, (_, i) =>
    pagedItems.slice(i * columnSize, i * columnSize + columnSize),
  ).filter((col) => col.length > 0);

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
          الأسعار الأساسية
        </Typography>
      </Stack>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Paper dir="ltr">
          <Stack
            direction="row"
            spacing={2}
            sx={{ p: 2, alignItems: "flex-start" }}
          >
            {itemColumns.map((colItems, colIndex) => (
              <TableContainer key={colIndex} sx={{ flex: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>اسم التحليل</TableCell>
                      <TableCell>السعر</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {colItems.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell sx={{ color: "primary.main" }}>
                          {item.name}
                        </TableCell>
                        <TableCell>{formatPrice(item.price)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ))}
          </Stack>
          <TablePagination
            component="div"
            count={sortedItems.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[25, 50, 100]}
          />
        </Paper>
      )}
    </Box>
  );
}
